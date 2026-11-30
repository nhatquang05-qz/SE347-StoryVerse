export const installMockClock = (fixedNowMs: number) => {
	const originalNow = Date.now;
	let currentNowMs = fixedNowMs;

	Date.now = () => currentNowMs;

	return {
		setNow(nextNowMs: number) {
			currentNowMs = nextNowMs;
		},
		advance(deltaMs: number) {
			currentNowMs += deltaMs;
		},
		restore() {
			Date.now = originalNow;
		},
	};
};
