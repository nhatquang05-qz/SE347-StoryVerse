export interface RecordedFetchCall {
	url: string;
	init?: RequestInit;
}

export type FetchHandler = (
	url: string,
	init?: RequestInit,
	callIndex?: number,
) => Promise<Response> | Response;

export const createJsonResponse = (
	body: unknown,
	status: number = 200,
	headers: Record<string, string> = {},
): Response =>
	new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': 'application/json',
			...headers,
		},
	});

export const createTextResponse = (
	body: string,
	status: number = 200,
	headers: Record<string, string> = {},
): Response =>
	new Response(body, {
		status,
		headers: {
			'Content-Type': 'text/plain',
			...headers,
		},
	});

export const installMockFetch = (handler: FetchHandler) => {
	const originalFetch = globalThis.fetch;
	const calls: RecordedFetchCall[] = [];

	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
		const callIndex = calls.length;
		calls.push({ url, init });
		return await handler(url, init, callIndex);
	}) as typeof fetch;

	return {
		calls,
		restore() {
			globalThis.fetch = originalFetch;
		},
	};
};
