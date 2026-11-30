const Groq = require('groq-sdk');
const appConfig = require('../config/appConfig');
const {
	STORIA_CONFIG,
	CUTE_REFUSALS,
	CODE_OR_FILE_PATTERNS,
	JAILBREAK_PATTERNS,
	OUTPUT_FORBIDDEN_PATTERNS,
	buildSystemPrompt,
} = require('../config/storiaConfig');
const userModel = require('../models/userModel');
const comicModel = require('../models/comicModel');

if (!appConfig.GROQ_API_KEY) {
	console.error('GROQ_API_KEY is not set. Please add it to your .env file.');
}

const groq = new Groq({
	apiKey: appConfig.GROQ_API_KEY,
});

const escapeHtml = (text) =>
	String(text)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

const formatReplyToHtml = (rawText, suggestions = []) => {
	const safeText = escapeHtml(rawText.trim())
		.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
		.replace(/\n/g, '<br/>');

	let htmlReply = `<p>${safeText}</p>`;

	if (suggestions.length > 0) {
		const cardsHtml = suggestions
			.map(
				(s) =>
					`<a href="/comic/${encodeURIComponent(s.id)}" class="chatbot-suggestion">
						<img src="${escapeHtml(s.imageUrl || '')}" alt="${escapeHtml(s.title)}" />
						<div class="chatbot-suggestion-info">
							<span class="chatbot-suggestion-title">${escapeHtml(s.title)}</span>
							<span class="chatbot-suggestion-cta">Xem truyện ngay →</span>
						</div>
					</a>`,
			)
			.join('');
		htmlReply += `<div class="chatbot-suggestion-list">${cardsHtml}</div>`;
	}

	return htmlReply;
};

const checkBlockedInput = (message) => {
	if (message.length > STORIA_CONFIG.maxMessageLength) {
		return CUTE_REFUSALS.tooLong;
	}
	if (JAILBREAK_PATTERNS.some((pattern) => pattern.test(message))) {
		return CUTE_REFUSALS.jailbreak;
	}
	if (CODE_OR_FILE_PATTERNS.some((pattern) => pattern.test(message))) {
		return CUTE_REFUSALS.codeOrFile;
	}
	return null;
};

const sanitizeHistory = (history) => {
	if (!Array.isArray(history)) return [];

	return history
		.filter(
			(item) =>
				item &&
				(item.role === 'user' || item.role === 'assistant') &&
				typeof item.content === 'string' &&
				item.content.trim().length > 0,
		)
		.slice(-STORIA_CONFIG.maxHistoryMessages)
		.map((item) => ({
			role: item.role,
			content: item.content.trim().slice(0, STORIA_CONFIG.maxMessageLength),
		}));
};

const askChatbotService = async (userId, message, history) => {
	if (!userId) {
		throw { status: 401, error: 'Unauthorized. Please log in.' };
	}
	if (!message || typeof message !== 'string' || !message.trim()) {
		throw { status: 400, error: 'Message is required.' };
	}
	if (!appConfig.GROQ_API_KEY) {
		throw { status: 500, error: 'Storia hiện chưa được cấu hình.' };
	}

	const cleanMessage = message.trim();

	const blockedRefusal = checkBlockedInput(cleanMessage);
	if (blockedRefusal) {
		return { reply: formatReplyToHtml(blockedRefusal), status: 200 };
	}

	try {
		let comicContext = '';
		let allComicsForContext = [];

		try {
			const [topViewedRows, topRatedRows, topUserRows, genreRows] = await Promise.all([
				comicModel.getTopViewedComicsRaw(),
				comicModel.getTopRatedComicsRaw(),
				userModel.getTopUsersRaw(5),
				comicModel.getAllGenresRaw(),
			]);

			const comicMap = new Map();
			[...topViewedRows, ...topRatedRows].forEach((c) => comicMap.set(c.id, c));
			allComicsForContext = Array.from(comicMap.values());

			if (genreRows.length > 0) {
				comicContext += '== CÁC THỂ LOẠI TRUYỆN HIỆN CÓ ==\n';
				comicContext += genreRows.map((g) => g.name).join(', ') + '\n\n';
			}

			if (topViewedRows.length > 0) {
				comicContext += '== TOP TRUYỆN XEM NHIỀU (Sắp xếp theo lượt xem) ==\n';
				comicContext +=
					topViewedRows
						.map(
							(c) =>
								`- (ID: ${c.id}) ${c.title} (Tác giả: ${c.author || 'N/A'}, Thể loại: ${c.genres || 'N/A'}, Lượt xem: ${c.viewCount})`,
						)
						.join('\n') + '\n\n';
			}

			if (topRatedRows.length > 0) {
				comicContext += '== TOP TRUYỆN ĐÁNH GIÁ CAO (Sắp xếp theo sao) ==\n';
				comicContext +=
					topRatedRows
						.map(
							(c) =>
								`- (ID: ${c.id}) ${c.title} (Tác giả: ${c.author || 'N/A'}, Rating: ${Number(c.avgRating).toFixed(1)} sao)`,
						)
						.join('\n') + '\n\n';
			}

			if (topUserRows.length > 0) {
				comicContext += '== TOP THÀNH VIÊN (CAO THỦ) ==\n';
				comicContext +=
					topUserRows
						.map((u) => `- ${u.fullName} (Cấp: ${u.level}, EXP: ${u.exp}%)`)
						.join('\n') + '\n\n';
			}
		} catch (dbError) {
			console.error('Lỗi khi lấy dữ liệu cho Storia:', dbError);
		}

		const safeHistory = sanitizeHistory(history);

		const messages = [
			{
				role: 'system',
				content: buildSystemPrompt(comicContext),
			},
			...safeHistory,
			{
				role: 'user',
				content: cleanMessage,
			},
		];

		const chatCompletion = await groq.chat.completions.create({
			messages,
			model: STORIA_CONFIG.model,
			temperature: STORIA_CONFIG.temperature,
			top_p: STORIA_CONFIG.topP,
			max_tokens: STORIA_CONFIG.maxTokens,
		});

		let reply =
			chatCompletion.choices[0]?.message?.content ||
			'Hic, Storia đang hơi lag xíu 🥺 Bạn thử nhắn lại cho mình sau một chút nha!';

		if (OUTPUT_FORBIDDEN_PATTERNS.some((pattern) => pattern.test(reply))) {
			return { reply: formatReplyToHtml(CUTE_REFUSALS.offTopic), status: 200 };
		}

		const suggestions = [];
		for (const comic of allComicsForContext) {
			if (!comic.title) continue;
			const escapedTitle = comic.title.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
			const titleRegex = new RegExp(escapedTitle, 'i');
			if (titleRegex.test(reply)) {
				suggestions.push({
					id: comic.id,
					title: comic.title,
					imageUrl: comic.coverImageUrl,
				});
				if (suggestions.length >= 4) break;
			}
		}

		const htmlReply = formatReplyToHtml(reply, suggestions);
		return { reply: htmlReply, status: 200 };
	} catch (error) {
		console.error('Groq API Error in service:', error);
		throw {
			status: error.status || 500,
			error: 'Hic, Storia đang hơi bận xíu 🥺 Bạn thử lại sau vài giây nha!',
		};
	}
};

module.exports = {
	askChatbotService,
};
