const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/appConfig');
const { getConnection } = require('../db/connection');

let io;

// Quản lý phòng Đọc chung (Read Party) trong bộ nhớ
const partyRooms = new Map();

const canUserAccessChapter = async (userId, comicId, chapterNumber) => {
	try {
		const connection = getConnection();
		const [chapters] = await connection.execute(
			'SELECT id, price FROM chapters WHERE comicId = ? AND chapterNumber = ? LIMIT 1',
			[comicId, chapterNumber],
		);
		const chapter = chapters[0];
		if (!chapter) {
			return { allowed: false, error: 'Không tìm thấy chương này.' };
		}
		if (!chapter.price || Number(chapter.price) <= 0) {
			return { allowed: true };
		}
		if (!userId) {
			return {
				allowed: false,
				error: `Bạn cần đăng nhập và mở khóa Chương ${chapterNumber} mới có thể vào phòng đọc chung.`,
			};
		}
		const [unlockedRows] = await connection.execute(
			'SELECT 1 FROM user_unlocked_chapters WHERE userId = ? AND chapterId = ? LIMIT 1',
			[userId, chapter.id],
		);
		if (unlockedRows.length === 0) {
			return {
				allowed: false,
				error: `Bạn cần mở khóa Chương ${chapterNumber} mới có thể tham gia phòng đọc chung này.`,
			};
		}
		return { allowed: true };
	} catch (error) {
		console.error('Check chapter access for Read Party error:', error);
		return { allowed: false, error: 'Không thể kiểm tra quyền đọc chương lúc này.' };
	}
};

const generateRoomCode = () => {
	const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	let code = '';
	for (let i = 0; i < 6; i += 1) {
		code += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return partyRooms.has(code) ? generateRoomCode() : code;
};

const serializePartyState = (roomCode, room) => ({
	roomCode,
	hostSocketId: room.hostSocketId,
	comicId: room.comicId,
	chapterNumber: room.chapterNumber,
	pageNumber: room.pageNumber,
	pageProgress: typeof room.pageProgress === 'number' ? room.pageProgress : 0,
	members: Array.from(room.members.entries()).map(([socketId, info]) => ({
		socketId,
		name: info.name,
		avatarUrl: info.avatarUrl,
		isHost: socketId === room.hostSocketId,
	})),
});

const removeClientFromParty = (client, roomCode) => {
	const room = partyRooms.get(roomCode);
	if (!room || !room.members.has(client.id)) return;

	room.members.delete(client.id);
	client.leave(`party_${roomCode}`);

	if (room.members.size === 0) {
		partyRooms.delete(roomCode);
		return;
	}

	// Nếu chủ phòng rời đi, chuyển quyền cho thành viên tiếp theo
	if (room.hostSocketId === client.id) {
		const nextHostId = room.members.keys().next().value;
		room.hostSocketId = nextHostId;
	}

	if (io) {
		io.to(`party_${roomCode}`).emit('party_state', serializePartyState(roomCode, room));
	}
};

module.exports = {
	init: (httpServer) => {
		const corsOrigin = process.env.CORS_ORIGIN || ['http://localhost:5173', 'https://localhost:5173'];

		io = new Server(httpServer, {
			cors: {
				origin: corsOrigin,
				methods: ['GET', 'POST'],
				credentials: true,
			},
		});
		// Chat global/chapter có API đọc công khai. Chỉ phòng cá nhân cần JWT.
		io.use((client, next) => {
			const token = client.handshake.auth?.token;
			if (!token) return next();
			try {
				const payload = jwt.verify(token, JWT_SECRET);
				if (!Number.isSafeInteger(Number(payload.id)) || Number(payload.id) <= 0) throw new Error();
				client.data.userId = Number(payload.id);
				next();
			} catch {
				next(new Error('Thông tin xác thực không hợp lệ.'));
			}
		});
		io.on('connection', (client) => {
			client.on('join_room', (room, acknowledge) => {
				const allowed =
					typeof room === 'string' &&
					(room === 'global' ||
						/^chapter_[1-9]\d*_[1-9]\d*$/.test(room) ||
						(client.data.userId && room === `user_${client.data.userId}`));
				if (!allowed) {
					if (typeof acknowledge === 'function') acknowledge({ error: 'Không có quyền vào phòng.' });
					return;
				}
				client.join(room);
				if (typeof acknowledge === 'function') acknowledge({ joined: true });
			});
			client.on('leave_room', (room) => {
				if (typeof room === 'string' && room !== client.id) client.leave(room);
			});

			// === Read Party (Đọc chung realtime) ===
			client.on('party_create', async (payload = {}, acknowledge) => {
				const comicId = Number(payload.comicId);
				const chapterNumber = Number(payload.chapterNumber);
				const pageNumber = Math.max(1, Number(payload.pageNumber) || 1);
				if (!comicId || !Number.isFinite(chapterNumber)) {
					if (typeof acknowledge === 'function') {
						acknowledge({ error: 'Thông tin truyện/chương không hợp lệ.' });
					}
					return;
				}

				const access = await canUserAccessChapter(client.data.userId, comicId, chapterNumber);
				if (!access.allowed) {
					if (typeof acknowledge === 'function') {
						acknowledge({ error: access.error });
					}
					return;
				}

				if (client.data.partyRoomCode) {
					removeClientFromParty(client, client.data.partyRoomCode);
				}

				const roomCode = generateRoomCode();
				const memberInfo = {
					name: String(payload.userName || 'Độc giả').slice(0, 40),
					avatarUrl: payload.avatarUrl ? String(payload.avatarUrl) : '',
				};
				const room = {
					hostSocketId: client.id,
					comicId,
					chapterNumber,
					pageNumber,
					members: new Map([[client.id, memberInfo]]),
				};
				partyRooms.set(roomCode, room);
				client.data.partyRoomCode = roomCode;
				client.join(`party_${roomCode}`);

				const state = serializePartyState(roomCode, room);
				if (typeof acknowledge === 'function') {
					acknowledge({ ok: true, state });
				}
			});

			client.on('party_join', async (payload = {}, acknowledge) => {
				const roomCode = String(payload.roomCode || '').trim().toUpperCase();
				const room = partyRooms.get(roomCode);
				if (!room) {
					if (typeof acknowledge === 'function') {
						acknowledge({ error: 'Mã phòng không tồn tại hoặc đã đóng.' });
					}
					return;
				}

				const access = await canUserAccessChapter(
					client.data.userId,
					room.comicId,
					room.chapterNumber,
				);
				if (!access.allowed) {
					if (typeof acknowledge === 'function') {
						acknowledge({ error: access.error });
					}
					return;
				}

				if (client.data.partyRoomCode && client.data.partyRoomCode !== roomCode) {
					removeClientFromParty(client, client.data.partyRoomCode);
				}

				const memberInfo = {
					name: String(payload.userName || 'Độc giả').slice(0, 40),
					avatarUrl: payload.avatarUrl ? String(payload.avatarUrl) : '',
				};
				room.members.set(client.id, memberInfo);
				client.data.partyRoomCode = roomCode;
				client.join(`party_${roomCode}`);

				const state = serializePartyState(roomCode, room);
				io.to(`party_${roomCode}`).emit('party_state', state);
				if (typeof acknowledge === 'function') {
					acknowledge({ ok: true, state });
				}
			});

			client.on('party_sync', (payload = {}) => {
				const roomCode = String(payload.roomCode || client.data.partyRoomCode || '').trim().toUpperCase();
				const room = partyRooms.get(roomCode);
				if (!room || room.hostSocketId !== client.id) return;

				const comicId = Number(payload.comicId) || room.comicId;
				const chapterNumber = Number.isFinite(Number(payload.chapterNumber))
					? Number(payload.chapterNumber)
					: room.chapterNumber;
				const pageNumber = Math.max(1, Number(payload.pageNumber) || 1);
				const rawProgress = Number(payload.pageProgress);
				const pageProgress = Number.isFinite(rawProgress)
					? Math.min(Math.max(rawProgress, 0), 1)
					: 0;

				room.comicId = comicId;
				room.chapterNumber = chapterNumber;
				room.pageNumber = pageNumber;
				room.pageProgress = pageProgress;

				client.to(`party_${roomCode}`).emit('party_synced', {
					comicId,
					chapterNumber,
					pageNumber,
					pageProgress,
				});
			});

			client.on('party_chat', (payload = {}) => {
				const roomCode = String(payload.roomCode || client.data.partyRoomCode || '').trim().toUpperCase();
				const room = partyRooms.get(roomCode);
				if (!room || !room.members.has(client.id)) return;

				const text = String(payload.message || '').trim().slice(0, 300);
				if (!text) return;

				const member = room.members.get(client.id);
				io.to(`party_${roomCode}`).emit('party_message', {
					id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
					senderId: client.id,
					userName: member?.name || 'Độc giả',
					message: text,
					timestamp: new Date().toLocaleTimeString('vi-VN', {
						hour: '2-digit',
						minute: '2-digit',
					}),
				});
			});

			client.on('party_reaction', (payload = {}) => {
				const roomCode = String(payload.roomCode || client.data.partyRoomCode || '').trim().toUpperCase();
				const room = partyRooms.get(roomCode);
				if (!room || !room.members.has(client.id)) return;

				const allowedEmojis = ['🔥', '😂', '😱', '❤️', '😭', '👏'];
				const emoji = allowedEmojis.includes(payload.emoji) ? payload.emoji : '🔥';
				const member = room.members.get(client.id);

				io.to(`party_${roomCode}`).emit('party_reaction_burst', {
					id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
					emoji,
					userName: member?.name || 'Độc giả',
				});
			});

			client.on('party_leave', (payload = {}) => {
				const roomCode = String(payload.roomCode || client.data.partyRoomCode || '').trim().toUpperCase();
				if (roomCode) {
					removeClientFromParty(client, roomCode);
					if (client.data.partyRoomCode === roomCode) {
						client.data.partyRoomCode = null;
					}
				}
			});

			client.on('disconnect', () => {
				if (client.data.partyRoomCode) {
					removeClientFromParty(client, client.data.partyRoomCode);
					client.data.partyRoomCode = null;
				}
			});
		});
		return io;
	},
	getIO: () => {
		if (!io) {
			throw new Error('Socket.io not initialized!');
		}
		return io;
	},
};
