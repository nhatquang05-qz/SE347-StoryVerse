require('dotenv').config();
const app = require('./src/app');
const http = require('http'); 
const socket = require('./src/utils/socket');
const { connectDB, closeDB } = require('./src/db/connection');
const { PORT } = require('./src/config/appConfig');
const { cleanupExpiredDanmakuService } = require('./src/services/chatService');

let danmakuCleanupTimer = null;

const startServer = async () => {
    try {
        await connectDB();

        // Dọn Danmaku quá hạn 5 phút mỗi phút 1 lần
        await cleanupExpiredDanmakuService(5);
        danmakuCleanupTimer = setInterval(() => {
            void cleanupExpiredDanmakuService(5);
        }, 60 * 1000);
        if (typeof danmakuCleanupTimer.unref === 'function') {
            danmakuCleanupTimer.unref();
        }
        
        const server = http.createServer(app);
        const io = socket.init(server);

        io.on('connection', (clientSocket) => {
            console.log('Client connected:', clientSocket.id);

            
            clientSocket.on('disconnect', () => {
                console.log('Client disconnected:', clientSocket.id);
            });
        });

        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

process.on('SIGINT', async () => {
    await closeDB();
    console.log('Server shutting down.');
    process.exit(0);
});
