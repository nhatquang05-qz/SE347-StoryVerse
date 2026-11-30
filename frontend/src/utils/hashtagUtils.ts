export interface ActiveHashtagMatch {
	query: string;
	start: number;
	end: number;
}

export interface ContentSegment {
	type: 'text' | 'hashtag';
	value: string;
	tag?: string;
}

const MAX_TAG_LENGTH = 50;
const ACTIVE_HASHTAG_BEFORE_CURSOR = /(?:^|[\s([{"'.,!?;:])#([\p{L}\p{N}_]{0,50})$/u;
const TAG_CHAR_REGEX = /^[\p{L}\p{N}_]/u;
const CONTENT_HASHTAG_REGEX = /(^|[\s([{"'.,!?;:])(#([\p{L}\p{N}_]{1,50}))/gu;

export const normalizeHashtag = (raw: string): string =>
	raw.trim().replace(/^#+/, '').normalize('NFC').toLowerCase();

export const getActiveHashtagAtCursor = (
	text: string,
	cursorPos: number,
): ActiveHashtagMatch | null => {
	const safeCursor = Math.max(0, Math.min(cursorPos, text.length));
	const beforeCursor = text.slice(0, safeCursor);
	const match = ACTIVE_HASHTAG_BEFORE_CURSOR.exec(beforeCursor);
	if (!match) return null;

	const queryBeforeCursor = match[1] || '';
	const start = safeCursor - queryBeforeCursor.length - 1;

	let end = safeCursor;
	while (end < text.length && TAG_CHAR_REGEX.test(text[end])) {
		end += 1;
	}

	const fullQuery = text.slice(start + 1, end);
	if (fullQuery.length > MAX_TAG_LENGTH) return null;

	return {
		query: fullQuery,
		start,
		end,
	};
};

export const replaceActiveHashtag = (
	text: string,
	match: ActiveHashtagMatch,
	tagName: string,
): { nextText: string; nextCursor: number } => {
	const cleanTag = tagName.trim().replace(/^#+/, '').slice(0, MAX_TAG_LENGTH);
	const prefix = text.slice(0, match.start);
	const suffix = text.slice(match.end);
	const needsTrailingSpace = suffix.length === 0 || !/^\s/.test(suffix);
	const inserted = `#${cleanTag}${needsTrailingSpace ? ' ' : ''}`;
	const nextText = `${prefix}${inserted}${suffix}`;
	const nextCursor = prefix.length + inserted.length;
	return { nextText, nextCursor };
};

export const splitContentWithHashtags = (content: string): ContentSegment[] => {
	if (!content) return [];
	const segments: ContentSegment[] = [];
	let lastIndex = 0;
	CONTENT_HASHTAG_REGEX.lastIndex = 0;

	let match: RegExpExecArray | null;
	while ((match = CONTENT_HASHTAG_REGEX.exec(content)) !== null) {
		const leading = match[1] || '';
		const fullTag = match[2];
		const tagName = match[3];
		const tagStart = match.index + leading.length;

		if (tagStart > lastIndex) {
			segments.push({
				type: 'text',
				value: content.slice(lastIndex, tagStart),
			});
		}

		segments.push({
			type: 'hashtag',
			value: fullTag,
			tag: tagName,
		});

		lastIndex = tagStart + fullTag.length;
	}

	if (lastIndex < content.length) {
		segments.push({
			type: 'text',
			value: content.slice(lastIndex),
		});
	}

	return segments;
};
