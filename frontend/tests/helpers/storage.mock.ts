export interface MockStorage extends Storage {
	dump(): Record<string, string>;
}

export const createMemoryStorage = (initial: Record<string, string> = {}): MockStorage => {
	const store = new Map<string, string>(Object.entries(initial));

	return {
		get length() {
			return store.size;
		},
		clear() {
			store.clear();
		},
		getItem(key: string) {
			return store.has(key) ? (store.get(key) ?? null) : null;
		},
		key(index: number) {
			return Array.from(store.keys())[index] ?? null;
		},
		removeItem(key: string) {
			store.delete(key);
		},
		setItem(key: string, value: string) {
			store.set(key, String(value));
		},
		dump() {
			return Object.fromEntries(store.entries());
		},
	};
};

export const installMockLocalStorage = (initial: Record<string, string> = {}) => {
	const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
	const storage = createMemoryStorage(initial);
	Object.defineProperty(globalThis, 'localStorage', {
		configurable: true,
		writable: true,
		value: storage,
	});

	return {
		storage,
		restore() {
			if (original) {
				Object.defineProperty(globalThis, 'localStorage', original);
			} else {
				delete (globalThis as { localStorage?: Storage }).localStorage;
			}
		},
	};
};
