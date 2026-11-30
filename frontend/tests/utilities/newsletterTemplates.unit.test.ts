import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	NEWSLETTER_TEMPLATES,
	STORYVERSE_EMAIL_LOGO_URL,
} from '../../src/utils/newsletterTemplates.ts';

describe('newsletterTemplates', () => {
	it('provides a valid HTTPS email logo URL', () => {
		assert.match(STORYVERSE_EMAIL_LOGO_URL, /^https:\/\//);
	});

	it('defines unique, well-formed newsletter templates with non-empty subject and HTML content', () => {
		assert.ok(NEWSLETTER_TEMPLATES.length >= 6);
		const ids = new Set<string>();
		const allowedIcons = new Set(['book', 'zap', 'gift', 'sparkles', 'rocket', 'wrench']);

		for (const tpl of NEWSLETTER_TEMPLATES) {
			assert.ok(tpl.id.trim().length > 0);
			assert.equal(ids.has(tpl.id), false, `Duplicate template id: ${tpl.id}`);
			ids.add(tpl.id);
			assert.ok(tpl.name.trim().length > 0);
			assert.ok(tpl.category.trim().length > 0);
			assert.ok(tpl.subject.trim().length > 0);
			assert.ok(tpl.content.trim().length > 0);
			assert.equal(allowedIcons.has(tpl.icon), true);
		}
	});
});
