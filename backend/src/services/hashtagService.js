const hashtagModel = require('../models/hashtagModel');

const MAX_TAG_LENGTH = 50;
const HASHTAG_REGEX = /(?:^|[\s([{"'.,!?;:])#([\p{L}\p{N}_]{1,50})/gu;
const VALID_TAG_REGEX = /^[\p{L}\p{N}_]{1,50}$/u;

const normalizeTagName = (raw) => {
	if (typeof raw !== 'string') return '';
	return raw.trim().replace(/^#+/, '').normalize('NFC').toLowerCase();
};

const extractHashtags = (content) => {
	if (typeof content !== 'string' || !content.includes('#')) {
		return [];
	}

	const seen = new Map();
	HASHTAG_REGEX.lastIndex = 0;

	let match;
	while ((match = HASHTAG_REGEX.exec(content)) !== null) {
		const rawName = match[1].normalize('NFC');
		const normalizedName = rawName.toLowerCase();
		if (normalizedName && !seen.has(normalizedName)) {
			seen.set(normalizedName, {
				name: rawName.slice(0, MAX_TAG_LENGTH),
				normalizedName: normalizedName.slice(0, MAX_TAG_LENGTH),
			});
		}
	}

	return Array.from(seen.values());
};

const syncPostHashtags = async (postId, content) => {
	const tags = extractHashtags(content);
	if (tags.length === 0) return [];

	const hashtagIds = [];
	for (const tag of tags) {
		const id = await hashtagModel.upsertHashtag(tag.name, tag.normalizedName);
		hashtagIds.push(id);
	}

	await hashtagModel.linkPostHashtags(postId, hashtagIds);
	return tags.map((tag, idx) => ({
		id: hashtagIds[idx],
		name: tag.name,
		normalizedName: tag.normalizedName,
	}));
};

const suggestHashtags = async (rawQuery = '', rawLimit = 8) => {
	const limit = Math.min(Math.max(parseInt(rawLimit, 10) || 8, 1), 20);
	const cleanedQuery = typeof rawQuery === 'string' ? rawQuery.trim().replace(/^#+/, '') : '';
	const normalizedQuery = normalizeTagName(cleanedQuery);

	if (cleanedQuery && !VALID_TAG_REGEX.test(cleanedQuery)) {
		return {
			query: cleanedQuery,
			normalizedQuery,
			exactMatch: false,
			suggestions: [],
		};
	}

	const rows = await hashtagModel.suggestHashtags(normalizedQuery, limit);
	const suggestions = rows.map((row) => ({
		id: row.id,
		name: row.name,
		normalizedName: row.normalizedName,
		postCount: Number(row.postCount) || 0,
	}));

	let exactMatch = false;
	if (normalizedQuery) {
		exactMatch = suggestions.some((item) => item.normalizedName === normalizedQuery);
		if (!exactMatch) {
			const existing = await hashtagModel.findByNormalizedName(normalizedQuery);
			exactMatch = Boolean(existing && Number(existing.postCount) > 0);
		}
	}

	return {
		query: cleanedQuery,
		normalizedQuery,
		exactMatch,
		suggestions,
	};
};

const getTrendingHashtags = async (rawLimit = 10, rawDays = 7) => {
	const limit = Math.min(Math.max(parseInt(rawLimit, 10) || 10, 1), 20);
	const days = Math.min(Math.max(parseInt(rawDays, 10) || 7, 1), 90);
	const rows = await hashtagModel.getTrendingHashtags(limit, days);

	return rows.map((row) => ({
		id: row.id,
		name: row.name,
		normalizedName: row.normalizedName,
		postCount: Number(row.postCount) || 0,
		recentPostCount: Number(row.recentPostCount) || 0,
	}));
};

module.exports = {
	normalizeTagName,
	extractHashtags,
	syncPostHashtags,
	suggestHashtags,
	getTrendingHashtags,
};
