export interface ApiEnvConfig {
	VITE_API_BASE_URL?: string;
	VITE_API_URL?: string;
}

const DEFAULT_API_BASE_URL = 'http://localhost:3000/api';

export const getApiBaseUrl = (
	env: ApiEnvConfig | undefined = import.meta.env as ApiEnvConfig | undefined,
): string => {
	const raw = env?.VITE_API_BASE_URL || env?.VITE_API_URL || DEFAULT_API_BASE_URL;
	return raw.trim().replace(/\/+$/, '') || DEFAULT_API_BASE_URL;
};

export const getApiOrigin = (apiBaseUrl: string = getApiBaseUrl()): string => {
	const cleaned = apiBaseUrl.trim().replace(/\/+$/, '');
	const origin = cleaned.replace(/\/api$/i, '');
	return origin || 'http://localhost:3000';
};
