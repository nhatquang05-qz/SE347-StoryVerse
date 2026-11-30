const mysql = require('mysql2/promise');
const dbConfig = require('../config/dbConfig');

let connection;
let pool;

const connectDB = async () => {
	try {
		connection = await mysql.createConnection(dbConfig);
		pool = mysql.createPool({
			...dbConfig,
			waitForConnections: true,
			connectionLimit: 10,
			queueLimit: 0,
		});
		console.log('Connected to MySQL database!');
	} catch (error) {
		console.error('Error connecting to database:', error);
		throw error;
	}
};

const getConnection = () => {
	if (!connection) {
		throw new Error('Database connection has not been established.');
	}
	return connection;
};

const getPool = () => {
	if (!pool) {
		throw new Error('Database pool has not been established.');
	}
	return pool;
};

/**
 * Chạy callback trong một MySQL transaction độc lập lấy từ pool.
 * Đảm bảo khóa dòng (SELECT ... FOR UPDATE) hoạt động chính xác giữa các request đồng thời.
 */
const withTransaction = async (callback) => {
	const dbPool = getPool();
	const conn = await dbPool.getConnection();
	let started = false;
	try {
		await conn.beginTransaction();
		started = true;
		const result = await callback(conn);
		await conn.commit();
		return result;
	} catch (error) {
		if (started) {
			try { await conn.rollback(); } catch (rollbackError) {
				console.error('Transaction rollback failed:', rollbackError);
			}
		}
		throw error;
	} finally {
		conn.release();
	}
};

const closeDB = async () => {
	if (pool) {
		try {
			await pool.end();
		} catch (err) {
			console.error('Error closing DB pool:', err);
		}
	}
	if (connection) {
		try {
			await connection.end();
			console.log('Database connection closed.');
		} catch (err) {
			console.error('Error closing DB connection:', err);
		}
	}
};

module.exports = { connectDB, getConnection, getPool, withTransaction, closeDB };
