const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/appConfig');

let io;

module.exports = {
  init: (httpServer) => {
    const corsOrigin = process.env.CORS_ORIGIN || ['http://localhost:5173', 'https://localhost:5173'];

    io = new Server(httpServer, {
      cors: {
        origin: corsOrigin,
        methods: ['GET', 'POST'],
        credentials: true
      }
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
        const allowed = typeof room === 'string' && (
          room === 'global' || /^chapter_[1-9]\d*_[1-9]\d*$/.test(room) ||
          (client.data.userId && room === `user_${client.data.userId}`)
        );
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
    });
    return io;
  },
  getIO: () => {
    if (!io) {
      throw new Error('Socket.io not initialized!');
    }
    return io;
  }
};
