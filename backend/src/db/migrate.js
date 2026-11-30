const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const mysql = require('mysql2/promise');
const dbConfig = require('../config/dbConfig');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const MIGRATIONS_TABLE = 'schema_migrations';

const getChecksum = (content) =>
	crypto.createHash('sha256').update(content.replace(/\r\n/g, '\n')).digest('hex');

const listMigrationFiles = () => {
	if (!fs.existsSync(MIGRATIONS_DIR)) {
		return [];
	}
	return fs
		.readdirSync(MIGRATIONS_DIR)
		.filter((file) => /^\d{4}_.+\.sql$/i.test(file))
		.sort();
};

const parseVersion = (filename) => filename.split('_')[0];

const openConnection = async () =>
	mysql.createConnection({
		...dbConfig,
		multipleStatements: true,
	});

const ensureMigrationsTable = async (connection) => {
	await connection.execute(`
		CREATE TABLE IF NOT EXISTS \`${MIGRATIONS_TABLE}\` (
			\`id\` int NOT NULL AUTO_INCREMENT,
			\`version\` varchar(20) NOT NULL,
			\`name\` varchar(255) NOT NULL,
			\`checksum\` varchar(64) NOT NULL,
			\`executed_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY (\`id\`),
			UNIQUE KEY \`uq_schema_migrations_version\` (\`version\`)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	`);
};

const getAppliedMigrations = async (connection) => {
	const [rows] = await connection.execute(
		`SELECT version, name, checksum, executed_at FROM \`${MIGRATIONS_TABLE}\` ORDER BY version ASC`,
	);
	return new Map(rows.map((row) => [row.version, row]));
};

const cmdCreate = (rawName) => {
	if (!rawName) {
		console.error('Vui lòng nhập tên migration. Ví dụ: npm run migrate:create -- add_comic_slug');
		process.exit(1);
	}

	const slug = rawName
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_+|_+$/g, '');

	if (!slug) {
		console.error('Tên migration chỉ nên gồm chữ cái không dấu, số và dấu gạch dưới.');
		process.exit(1);
	}

	if (!fs.existsSync(MIGRATIONS_DIR)) {
		fs.mkdirSync(MIGRATIONS_DIR, { recursive: true });
	}

	const files = listMigrationFiles();
	const lastVersion = files.length > 0 ? parseInt(parseVersion(files[files.length - 1]), 10) : 0;
	const nextVersion = String(lastVersion + 1).padStart(4, '0');
	const filename = `${nextVersion}_${slug}.sql`;
	const filepath = path.join(MIGRATIONS_DIR, filename);

	const template = [
		'-- ============================================================================',
		`-- Migration: ${nextVersion}_${slug}`,
		`-- Created:   ${new Date().toISOString().slice(0, 10)}`,
		'-- Description: <Mô tả ngắn gọn thay đổi schema>',
		'-- ============================================================================',
		'',
		'-- Viết câu lệnh SQL của bạn ở đây (ưu tiên idempotent khi có thể):',
		'',
	].join('\n');

	fs.writeFileSync(filepath, template, 'utf8');
	console.log(`Đã tạo migration mới: backend/src/db/migrations/${filename}`);
};

const cmdStatus = async () => {
	const connection = await openConnection();
	try {
		await ensureMigrationsTable(connection);
		const applied = await getAppliedMigrations(connection);
		const files = listMigrationFiles();

		if (files.length === 0) {
			console.log('Chưa có file migration nào.');
			return;
		}

		console.log(`\nTrạng thái migration (${dbConfig.database}):\n`);
		for (const file of files) {
			const version = parseVersion(file);
			const content = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
			const checksum = getChecksum(content);
			const record = applied.get(version);

			if (!record) {
				console.log(`  [PENDING ] ${file}`);
			} else if (record.checksum !== checksum) {
				console.log(`  [MODIFIED] ${file}  (cảnh báo: file đã bị sửa sau khi chạy!)`);
			} else {
				const ts = new Date(record.executed_at).toISOString().replace('T', ' ').slice(0, 19);
				console.log(`  [APPLIED ] ${file}  (${ts})`);
			}
		}
		console.log('');
	} finally {
		await connection.end();
	}
};

const cmdBaseline = async (targetVersion = '0001') => {
	const files = listMigrationFiles();
	const targetFile = files.find((file) => parseVersion(file) === targetVersion);

	if (!targetFile) {
		console.error(`Không tìm thấy migration version ${targetVersion}.`);
		process.exit(1);
	}

	const connection = await openConnection();
	try {
		await ensureMigrationsTable(connection);
		const applied = await getAppliedMigrations(connection);

		if (applied.has(targetVersion)) {
			console.log(`Migration ${targetFile} đã được đánh dấu áp dụng trước đó.`);
			return;
		}

		const content = fs.readFileSync(path.join(MIGRATIONS_DIR, targetFile), 'utf8');
		const checksum = getChecksum(content);

		await connection.execute(
			`INSERT INTO \`${MIGRATIONS_TABLE}\` (version, name, checksum) VALUES (?, ?, ?)`,
			[targetVersion, targetFile, checksum],
		);

		console.log(
			`Đã baseline thành công: đánh dấu ${targetFile} đã áp dụng (không chạy lại SQL).`,
		);
	} finally {
		await connection.end();
	}
};

const cmdUp = async () => {
	const files = listMigrationFiles();
	if (files.length === 0) {
		console.log('Không có file migration nào để chạy.');
		return;
	}

	const connection = await openConnection();
	try {
		await ensureMigrationsTable(connection);
		const applied = await getAppliedMigrations(connection);

		let executedCount = 0;

		for (const file of files) {
			const version = parseVersion(file);
			const filepath = path.join(MIGRATIONS_DIR, file);
			const content = fs.readFileSync(filepath, 'utf8');
			const checksum = getChecksum(content);
			const record = applied.get(version);

			if (record) {
				if (record.checksum !== checksum) {
					throw new Error(
						`Migration ${file} đã được chạy trước đó nhưng nội dung file đã thay đổi. ` +
							'Không sửa migration cũ — hãy tạo migration mới!',
					);
				}
				continue;
			}

			console.log(`Đang chạy migration: ${file}...`);
			await connection.query(content);
			await connection.execute(
				`INSERT INTO \`${MIGRATIONS_TABLE}\` (version, name, checksum) VALUES (?, ?, ?)`,
				[version, file, checksum],
			);
			console.log(`  ✓ Hoàn tất ${file}`);
			executedCount += 1;
		}

		if (executedCount === 0) {
			console.log('Database đã ở phiên bản mới nhất, không có migration nào cần chạy.');
		} else {
			console.log(`\nĐã áp dụng thành công ${executedCount} migration.`);
		}
	} finally {
		await connection.end();
	}
};

const main = async () => {
	const [, , command = 'up', arg] = process.argv;

	try {
		switch (command) {
			case 'up':
				await cmdUp();
				break;
			case 'status':
				await cmdStatus();
				break;
			case 'baseline':
				await cmdBaseline(arg || '0001');
				break;
			case 'create':
				cmdCreate(arg);
				break;
			default:
				console.log(
					[
						'Cách dùng:',
						'  npm run migrate                  # Chạy các migration mới chưa áp dụng',
						'  npm run migrate:status           # Xem trạng thái các migration',
						'  npm run migrate:baseline         # Đánh dấu 0001 đã có sẵn trên DB hiện tại',
						'  npm run migrate:create -- <ten>  # Tạo file migration SQL mới',
					].join('\n'),
				);
				process.exit(1);
		}
	} catch (error) {
		console.error('Migration thất bại:', error.message || error);
		process.exit(1);
	}
};

main();
