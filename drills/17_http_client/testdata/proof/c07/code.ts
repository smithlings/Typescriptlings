interface Part {
	id: string;
	cents: number;
}

interface Slots {
	run<T>(work: () => Promise<T>): Promise<T>;
}

async function setPrices(parts: readonly Part[], slots: Slots, put: (part: Part) => Promise<void>): Promise<number> {
	await Promise.all(parts.map((part) => slots.run(() => put(part))));
	return parts.length;
}

export { setPrices };
