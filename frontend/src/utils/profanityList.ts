export const BadWords: string[] = [
	'chửi1',
	'bậy2',
	'tục3',
	'cấm4',
	'dm',
	'vl',
	'đụ',
	'cặc',
	'lồn',
	'mẹ',
	'má',
	'fuck',
	'chó',
	'đĩ',
	'đỉ',
	'moá',
	'moẹ',
	'clm',
	'cmm',
	'mm',
	'súc vật',
	'sv',
	'súc sinh',
	'loz',
	'lmm',
	'lồn mẹ m',
	'con mẹ m',
	'cứt',
	'shit',
	'shjt',
	'óc cặc',
	'ắc cọc',
	'óc cặt',
	'ắt cọc',
	'não chó',
	'ngu',
	// ... các từ khác
];

export const allForbiddenWords = [...BadWords];

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildWordBoundaryRegex = (word: string, flags: string): RegExp =>
	new RegExp(`(?<![\\p{L}\\p{N}_])${escapeRegex(word.normalize('NFC'))}(?![\\p{L}\\p{N}_])`, flags);

const sortedForbiddenWords = [...allForbiddenWords].sort((a, b) => b.length - a.length);

export const isProfane = (text: string): boolean => {
	const normalized = text.normalize('NFC');
	for (const word of sortedForbiddenWords) {
		const regex = buildWordBoundaryRegex(word, 'iu');
		if (regex.test(normalized)) {
			return true;
		}
	}
	return false;
};

export const cleanText = (text: string): string => {
	let cleanedText = text.normalize('NFC');
	for (const word of sortedForbiddenWords) {
		const regex = buildWordBoundaryRegex(word, 'giu');
		cleanedText = cleanedText.replace(regex, '***');
	}
	return cleanedText;
};
