const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');

const suites = ['unit', 'api', 'integration', 'security', 'concurrency', 'database'];
const selected = process.argv[2] || 'all';
if (!['all', 'coverage', ...suites].includes(selected)) throw new Error('Suite không hợp lệ');
const dirs = suites.includes(selected) ? [selected] : suites;
const files = dirs.flatMap((dir) =>
	fs
		.readdirSync(path.join(__dirname, dir))
		.filter((file) => file.endsWith('.test.js'))
		.sort()
		.map((file) => `tests/${dir}/${file}`),
);
// Không kế thừa credentials hoặc NODE_OPTIONS từ môi trường máy phát triển.
const env = {};
for (const key of ['PATH', 'Path', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP']) {
	if (process.env[key]) env[key] = process.env[key];
}
Object.assign(env, {
	NODE_ENV: 'test',
	TZ: 'UTC',
	JWT_SECRET: 'storyverse-native-tests-only-not-a-production-secret',
});
const args = [
	'--require',
	'./tests/helpers/safety.helper.js',
	'--test',
	'--test-concurrency=1',
	'--test-timeout=10000',
	'--test-reporter=tap',
];
if (selected === 'coverage')
	args.push('--experimental-test-coverage', '--test-coverage-include=src/**/*.js');
const result = spawnSync(process.execPath, [...args, ...files], {
	cwd: path.resolve(__dirname, '..'),
	env,
	stdio: 'inherit',
	timeout: 120000,
});
if (result.error) console.error(result.error);
process.exitCode = result.status ?? 1;
