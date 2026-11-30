const chatModel = require('../models/chatModel');

const formatMessage = (row) => ({
    id: row.id,
    userId: String(row.userId),
    userName: row.userName,
    avatarUrl: row.avatarUrl,
    timestamp: new Date(row.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    message: row.message,
    userLevel: row.level,
    imageUrl: row.imageUrl,
    stickerUrl: row.stickerUrl,
    likes: row.likes ? row.likes.split(',') : [],
    replyTo: row.replyToMessageId,
    replyToAuthor: row.replyToAuthor,
    levelSystem: row.levelSystem || 'Bình Thường',
});

const getGlobalMessagesService = async () => {
    try {
        const rows = await chatModel.getGlobalMessagesRaw();
        const messages = rows.map(formatMessage).reverse();
        return messages;
    } catch (error) {
        console.error("Get global messages error in service:", error);
        throw { status: 500, error: 'Failed to fetch global messages' };
    }
};

const getChapterMessagesService = async (comicId, chapterId) => {
    try {
        const rows = await chatModel.getChapterMessagesRaw(comicId, chapterId);
        const messages = rows.map(formatMessage);
        return messages;
    } catch (error) {
        console.error("Get chapter messages error in service:", error);
        throw { status: 500, error: 'Failed to fetch chapter messages' };
    }
};

const postMessageService = async (userId, comicId, chapterId, message, imageUrl, stickerUrl, replyToMessageId) => {
    // Business Logic: Validation
    if (!message && !imageUrl && !stickerUrl) {
        throw { status: 400, error: 'Message content is empty' };
    }

    try {
        const newMessageId = await chatModel.postMessageRaw(userId, comicId, chapterId, message, imageUrl, stickerUrl, replyToMessageId);
        
        const newMsgRow = await chatModel.getMessageByIdRaw(newMessageId);

        if (!newMsgRow) {
            throw new Error("Failed to retrieve new message after posting");
        }

        return formatMessage(newMsgRow);
    } catch (error) {
        console.error("Post message error in service:", error);
        throw { status: error.status || 500, error: 'Failed to post message' };
    }
};

const toggleLikeMessageService = async (userId, messageId) => {
    try {
        const existingLike = await chatModel.findLike(messageId, userId);

        let isLiked = false;
        if (existingLike) {
            await chatModel.removeLike(messageId, userId);
            isLiked = false;
        } else {
            await chatModel.addLike(messageId, userId);
            isLiked = true;
        }
        
        return { success: true, isLiked: isLiked };
    } catch (error) {
        console.error("Toggle like error in service:", error);
        throw { status: 500, error: 'Failed to toggle like' };
    }
};

const deleteMessageService = async (userId, messageId) => {
    const parsedMessageId = parseInt(messageId, 10);
    if (!Number.isInteger(parsedMessageId) || parsedMessageId <= 0) {
        throw { status: 400, error: 'ID tin nhắn không hợp lệ' };
    }

    try {
        const existingMessage = await chatModel.findMessageOwnershipById(parsedMessageId);
        if (!existingMessage) {
            throw { status: 404, error: 'Không tìm thấy tin nhắn' };
        }

        if (String(existingMessage.userId) !== String(userId)) {
            throw { status: 403, error: 'Bạn chỉ có thể xoá tin nhắn của chính mình' };
        }

        const deleted = await chatModel.deleteMessageById(parsedMessageId);
        if (!deleted) {
            throw { status: 404, error: 'Không tìm thấy tin nhắn để xoá' };
        }

        return {
            success: true,
            messageId: parsedMessageId,
            comicId: existingMessage.comicId,
            chapterId: existingMessage.chapterId,
        };
    } catch (error) {
        if (error.status) throw error;
        console.error("Delete message error in service:", error);
        throw { status: 500, error: 'Không thể xoá tin nhắn' };
    }
};

module.exports = {
    getGlobalMessagesService,
    getChapterMessagesService,
    postMessageService,
    toggleLikeMessageService,
    deleteMessageService
};