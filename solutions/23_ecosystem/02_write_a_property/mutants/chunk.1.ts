// returns one empty chunk for an empty array
export function chunk<T>(items: readonly T[], size: number): T[][] {
	if (!Number.isInteger(size) || size < 1) throw new RangeError(`size must be a whole number of 1 or more, got ${size}`);
	if (items.length === 0) return [[]];
	const out: T[][] = [];
	for (let i = 0; i < items.length; i += size) {
		out.push(items.slice(i, i + size));
	}
	return out;
}
