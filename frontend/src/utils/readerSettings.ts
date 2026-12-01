export type ReadingMode = 'vertical' | 'paged';
export type EyeFilterPreset = 'none' | 'warm' | 'sepia' | 'night';

export interface ReaderSettings {
	readingMode: ReadingMode;
	eyeFilter: EyeFilterPreset;
	brightness: number;
	imageWidthPercent: number;
	autoScrollSpeed: number;
	danmakuEnabled: boolean;
}

const STORAGE_KEY = 'storyverse_reader_settings_v1';

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
	readingMode: 'vertical',
	eyeFilter: 'none',
	brightness: 100,
	imageWidthPercent: 100,
	autoScrollSpeed: 2,
	danmakuEnabled: true,
};

export const clampNumber = (value: number, min: number, max: number, fallback: number): number => {
	if (!Number.isFinite(value)) return fallback;
	return Math.min(Math.max(value, min), max);
};

export const loadReaderSettings = (): ReaderSettings => {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return DEFAULT_READER_SETTINGS;
		const parsed = JSON.parse(raw) as Partial<ReaderSettings>;
		const readingMode: ReadingMode =
			parsed.readingMode === 'paged' || parsed.readingMode === 'vertical'
				? parsed.readingMode
				: DEFAULT_READER_SETTINGS.readingMode;
		const eyeFilter: EyeFilterPreset =
			parsed.eyeFilter === 'warm' ||
			parsed.eyeFilter === 'sepia' ||
			parsed.eyeFilter === 'night' ||
			parsed.eyeFilter === 'none'
				? parsed.eyeFilter
				: DEFAULT_READER_SETTINGS.eyeFilter;

		return {
			readingMode,
			eyeFilter,
			brightness: clampNumber(
				Number(parsed.brightness),
				60,
				115,
				DEFAULT_READER_SETTINGS.brightness,
			),
			imageWidthPercent: clampNumber(
				Number(parsed.imageWidthPercent),
				60,
				100,
				DEFAULT_READER_SETTINGS.imageWidthPercent,
			),
			autoScrollSpeed:
				Math.round(
					clampNumber(
						Number(parsed.autoScrollSpeed),
						0.25,
						5,
						DEFAULT_READER_SETTINGS.autoScrollSpeed,
					) * 4,
				) / 4,
			danmakuEnabled:
				typeof parsed.danmakuEnabled === 'boolean'
					? parsed.danmakuEnabled
					: DEFAULT_READER_SETTINGS.danmakuEnabled,
		};
	} catch {
		return DEFAULT_READER_SETTINGS;
	}
};

export const saveReaderSettings = (settings: ReaderSettings): void => {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
	} catch {
		// Bỏ qua nếu trình duyệt chặn localStorage
	}
};

export const buildReaderFilterCss = (settings: ReaderSettings): string => {
	const brightnessRatio = (clampNumber(settings.brightness, 60, 115, 100) / 100).toFixed(2);
	switch (settings.eyeFilter) {
		case 'warm':
			return `brightness(${brightnessRatio}) sepia(18%) saturate(95%)`;
		case 'sepia':
			return `brightness(${brightnessRatio}) sepia(38%) contrast(96%)`;
		case 'night':
			return `brightness(${Math.min(Number(brightnessRatio), 0.84).toFixed(2)}) contrast(92%) saturate(85%)`;
		default:
			return `brightness(${brightnessRatio})`;
	}
};
