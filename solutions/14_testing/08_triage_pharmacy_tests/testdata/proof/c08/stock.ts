interface Store {
	save(pack: string): Promise<void>;
	sales(): Promise<string[]>;
}

/** What a write has to wait for. In memory that is nothing. */
let disk: Promise<void> = Promise.resolve();

export function busyDisk(until: Promise<void>): void {
	disk = until;
}

export function testStore(): Store {
	const saved: string[] = [];
	return {
		save: async (pack) => {
			await disk;
			saved.push(pack);
		},
		sales: async () => [...saved],
	};
}

export let sell = (store: Store, pack: string): void => {
	void store.save(pack);
};

export function use(other: typeof sell): void {
	sell = other;
}
