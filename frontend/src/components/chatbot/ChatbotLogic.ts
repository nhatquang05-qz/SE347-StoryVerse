const API_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface ChatHistory {
	role: 'user' | 'model';
	parts: string;
	timestamp?: string;
}

export const stripHtml = (value: string): string =>
	value
		.replace(/<[^>]*>?/gm, ' ')
		.replace(/\s+/g, ' ')
		.trim();

export const formatChatHistory = (history: ChatHistory[]) =>
	history.map((item) => ({
		role: item.role === 'model' ? 'assistant' : item.role,
		content: stripHtml(item.parts),
	}));

export const getBotResponse = async (
	message: string,
	history: ChatHistory[],
	token: string,
): Promise<string> => {
	const formattedHistory = formatChatHistory(history);

	try {
		const response = await fetch(`${API_URL}/chatbot/ask`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				message,
				history: formattedHistory,
			}),
		});

		const data = (await response.json()) as { reply?: string; error?: string };

		if (!response.ok) {
			return (
				data.error ||
				'<p>Hic, Storia đang gặp trục trặc nhỏ xíu 🥺 Bạn thử lại sau vài giây nha!</p>'
			);
		}

		return (
			data.reply ||
			'<p>Hic, Storia chưa nghe rõ lắm 🥺 Bạn nhắn lại giúp mình với nha!</p>'
		);
	} catch (error) {
		console.error('Error fetching Storia response:', error);
		return '<p>Ui da, kết nối mạng hơi chập chờn rồi 🥺 Bạn kiểm tra mạng rồi thử lại với Storia nha!</p>';
	}
};
