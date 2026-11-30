const ALLOWED_TAGS = new Set([
	'a',
	'b',
	'blockquote',
	'br',
	'code',
	'div',
	'em',
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
	'hr',
	'i',
	'li',
	'ol',
	'p',
	'pre',
	'span',
	'strong',
	'u',
	'ul',
]);

const VOID_TAGS = new Set(['br', 'hr']);

const DANGEROUS_CONTAINER_REGEX =
	/<\s*(script|style|iframe|object|embed|svg|math|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const HTML_COMMENT_REGEX = /<!--[\s\S]*?-->/g;

const ATTR_REGEX = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

const stripControlAndWhitespace = (value: string): string =>
	Array.from(value)
		.filter((ch) => {
			const code = ch.charCodeAt(0);
			return code > 0x20 && code !== 0x7f;
		})
		.join('');

const isSafeUrl = (rawUrl: string): boolean => {
	const normalized = stripControlAndWhitespace(rawUrl).toLowerCase();
	if (!normalized) return false;
	if (normalized.startsWith('/') || normalized.startsWith('#')) return true;
	return (
		normalized.startsWith('https://') ||
		normalized.startsWith('http://') ||
		normalized.startsWith('mailto:')
	);
};

const sanitizeStyle = (rawStyle: string): string => {
	const cleaned = rawStyle.replace(/\/\*[\s\S]*?\*\//g, '').trim();
	if (
		/expression\s*\(/i.test(cleaned) ||
		/javascript\s*:/i.test(cleaned) ||
		/vbscript\s*:/i.test(cleaned) ||
		/url\s*\(/i.test(cleaned) ||
		/@import/i.test(cleaned)
	) {
		return '';
	}
	return cleaned;
};

const escapeAttrValue = (value: string): string =>
	value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const sanitizeAttributes = (tagName: string, rawAttrs: string): string => {
	const safeAttrs: string[] = [];
	let hasTargetBlank = false;
	let hasRel = false;

	ATTR_REGEX.lastIndex = 0;
	let match: RegExpExecArray | null;
	while ((match = ATTR_REGEX.exec(rawAttrs)) !== null) {
		const attrName = match[1].toLowerCase();
		const attrValue = match[2] ?? match[3] ?? match[4] ?? '';

		if (attrName.startsWith('on')) continue;

		if (attrName === 'class') {
			safeAttrs.push(`class="${escapeAttrValue(attrValue)}"`);
		} else if (attrName === 'style') {
			const safeStyle = sanitizeStyle(attrValue);
			if (safeStyle) {
				safeAttrs.push(`style="${escapeAttrValue(safeStyle)}"`);
			}
		} else if (tagName === 'a' && attrName === 'href') {
			if (isSafeUrl(attrValue)) {
				safeAttrs.push(`href="${escapeAttrValue(attrValue.trim())}"`);
			}
		} else if (tagName === 'a' && attrName === 'target') {
			if (attrValue === '_blank' || attrValue === '_self') {
				safeAttrs.push(`target="${attrValue}"`);
				if (attrValue === '_blank') hasTargetBlank = true;
			}
		} else if (tagName === 'a' && attrName === 'rel') {
			hasRel = true;
			safeAttrs.push(`rel="${escapeAttrValue(attrValue)}"`);
		}
	}

	if (hasTargetBlank && !hasRel) {
		safeAttrs.push('rel="noopener noreferrer"');
	}

	return safeAttrs.length > 0 ? ` ${safeAttrs.join(' ')}` : '';
};

export const sanitizeHtml = (input: string): string => {
	if (!input) return '';

	let cleaned = input.replace(HTML_COMMENT_REGEX, '');
	let prev: string;
	do {
		prev = cleaned;
		cleaned = cleaned.replace(DANGEROUS_CONTAINER_REGEX, '');
	} while (cleaned !== prev);

	return cleaned.replace(/<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g, (_full, slash, rawTag, rawAttrs) => {
		const tagName = String(rawTag).toLowerCase();
		if (!ALLOWED_TAGS.has(tagName)) {
			return '';
		}
		if (slash) {
			return VOID_TAGS.has(tagName) ? '' : `</${tagName}>`;
		}
		if (VOID_TAGS.has(tagName)) {
			return `<${tagName}>`;
		}
		const attrs = sanitizeAttributes(tagName, String(rawAttrs || ''));
		return `<${tagName}${attrs}>`;
	});
};

export const extractPlainTextFromHtml = (input: string): string => {
	if (!input) return '';
	const withoutDangerous = input
		.replace(HTML_COMMENT_REGEX, '')
		.replace(DANGEROUS_CONTAINER_REGEX, ' ');

	return withoutDangerous
		.replace(/<[^>]*>/g, ' ')
		.replace(/&nbsp;/gi, ' ')
		.replace(/&amp;/gi, '&')
		.replace(/&lt;/gi, '<')
		.replace(/&gt;/gi, '>')
		.replace(/&quot;/gi, '"')
		.replace(/&#39;/gi, "'")
		.replace(/\s+/g, ' ')
		.trim();
};
