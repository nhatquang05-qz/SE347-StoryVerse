import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractPlainTextFromHtml, sanitizeHtml } from '../../src/utils/htmlSanitizer.ts';
import { NEWSLETTER_TEMPLATES } from '../../src/utils/newsletterTemplates.ts';

describe('htmlSanitizer (FE-SEC-001 regression)', () => {
	describe('sanitizeHtml', () => {
		it('preserves safe formatting tags, safe styles, and HTTPS links', () => {
			const input =
				'<p>Chào <strong>StoryVerse</strong>! <a href="https://storyverse.vn" class="btn" target="_blank">Đọc ngay</a></p>';
			const output = sanitizeHtml(input);
			assert.equal(
				output,
				'<p>Chào <strong>StoryVerse</strong>! <a href="https://storyverse.vn" class="btn" target="_blank" rel="noopener noreferrer">Đọc ngay</a></p>',
			);
		});

		it('strips script, iframe, svg, and event handler XSS payloads', () => {
			assert.equal(sanitizeHtml('<script>alert(1)</script><p>An toàn</p>'), '<p>An toàn</p>');
			assert.equal(sanitizeHtml('<img src="x" onerror="alert(1)" />Hi'), 'Hi');
			assert.equal(sanitizeHtml('<svg onload="alert(1)"><circle /></svg>Ok'), 'Ok');
			assert.equal(sanitizeHtml('<iframe src="https://evil.com"></iframe>Text'), 'Text');
			assert.equal(sanitizeHtml('<div onclick="steal()">Click</div>'), '<div>Click</div>');
		});

		it('blocks javascript:, vbscript:, and data: URLs in anchor href and unsafe CSS', () => {
			assert.equal(sanitizeHtml('<a href="javascript:alert(1)">X</a>'), '<a>X</a>');
			assert.equal(sanitizeHtml('<a href="  JaVaScRiPt:alert(1)">X</a>'), '<a>X</a>');
			assert.equal(sanitizeHtml('<a href="java\u0000script:alert(1)">X</a>'), '<a>X</a>');
			assert.equal(sanitizeHtml('<a href="java\tscript:alert(1)">X</a>'), '<a>X</a>');
			assert.equal(
				sanitizeHtml('<a href="data:text/html,<script>alert(1)</script>">X</a>'),
				'<a>X</a>',
			);
			assert.equal(
				sanitizeHtml('<span style="background:url(javascript:alert(1))">Hi</span>'),
				'<span>Hi</span>',
			);
			assert.equal(
				sanitizeHtml('<span style="width: expression(alert(1))">Hi</span>'),
				'<span>Hi</span>',
			);
		});

		it('preserves built-in newsletter templates without breaking content', () => {
			for (const tpl of NEWSLETTER_TEMPLATES) {
				const sanitized = sanitizeHtml(tpl.content);
				assert.ok(sanitized.includes('StoryVerse'));
				assert.equal(sanitized.includes('<script'), false);
			}
		});
	});

	describe('extractPlainTextFromHtml', () => {
		it('extracts plain text without executing or keeping dangerous tags', () => {
			assert.equal(
				extractPlainTextFromHtml(
					'<strong>Đơn hàng #123</strong> đã được giao!<script>alert(1)</script>',
				),
				'Đơn hàng #123 đã được giao!',
			);
			assert.equal(
				extractPlainTextFromHtml('<img src=x onerror=alert(1)>Bạn nhận được &amp; 50 Xu'),
				'Bạn nhận được & 50 Xu',
			);
		});
	});
});
