const assert = require('node:assert/strict');

// Kịch bản SQL có thứ tự, fail khi có truy vấn ngoài dự kiến. Không mô phỏng MySQL locking.
function sqlMock(steps) {
	const calls = [];
	return {
		calls,
		async execute(sql, params) {
			const step = steps[calls.length];
			calls.push({ sql, params });
			assert.ok(step, `SQL ngoài dự kiến: ${sql}`);
			assert.match(sql, step.match);
			if (step.params) assert.deepEqual(params, step.params);
			if (step.error) throw step.error;
			return [step.rows ?? { affectedRows: 1, insertId: 42 }];
		},
		done() {
			assert.equal(calls.length, steps.length, 'Phải thực hiện đủ kịch bản SQL');
		},
	};
}
module.exports = { sqlMock };
