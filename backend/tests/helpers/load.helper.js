const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const config = require('../fixtures/config.fixture');

const root = path.resolve(__dirname, '../../src');
const deny = () => {
	throw new Error('TEST SAFETY: dependency chưa được thay thế');
};

// Mỗi lần gọi có cache riêng; không sửa require.cache hay Module._load toàn cục.
// Chạy mã nguồn CommonJS thật; chỉ thay dependency tại ranh giới I/O.
function loader(overrides = {}) {
	const mocks = {
		'config/appConfig.js': config,
		'config/dbConfig.js': {},
		'db/connection.js': { getConnection: deny, withTransaction: deny, connectDB: deny },
		'mysql2/promise': { createConnection: deny, createPool: deny },
		dotenv: { config: deny },
		nodemailer: { createTransport: () => ({ sendMail: deny }) },
		'google-auth-library': {
			OAuth2Client: class {
				verifyIdToken() {
					return deny();
				}
			},
		},
		axios: { get: deny, post: deny },
		'groq-sdk': class {
			constructor() {
				this.chat = { completions: { create: deny } };
			}
		},
		cloudinary: { v2: { config: deny, uploader: { upload: deny, upload_stream: deny } } },
		...overrides,
	};
	const cache = new Map();
	function load(filename) {
		const key = path.relative(root, filename).split(path.sep).join('/');
		if (Object.hasOwn(mocks, key) && mocks[key] !== undefined) return mocks[key];
		if (cache.has(filename)) return cache.get(filename).exports;
		const mod = new Module(filename);
		mod.filename = filename;
		mod.paths = Module._nodeModulePaths(path.dirname(filename));
		const nativeRequire = Module.createRequire(filename);
		mod.require = (request) => {
			if (Object.hasOwn(mocks, request)) return mocks[request];
			const resolved = nativeRequire.resolve(request);
			if (resolved.startsWith(root + path.sep)) return load(resolved);
			return nativeRequire(request);
		};
		cache.set(filename, mod);
		mod._compile(fs.readFileSync(filename, 'utf8'), filename);
		return mod.exports;
	}
	return (relative) => load(path.resolve(root, relative));
}

function response() {
	return {
		statusCode: 200,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(body) {
			this.body = body;
			return this;
		},
		sendStatus(code) {
			this.statusCode = code;
			return this;
		},
	};
}

module.exports = { loader, response, deny };
