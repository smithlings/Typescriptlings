// merges a short last chunk into the one before it, making that one too long
export function chunk<T>(items: readonly T[], size: number): T[][] {
	if (!Number.isInteger(size) || size < 1) throw new RangeError(`size must be a whole number of 1 or more, got ${size}`);
	const out: T[][] = [];
	for (let i = 0; i < items.length; i += size) {
		const piece = items.slice(i, i + size);
		const last = out.at(-1);
		if (piece.length < size && last !== undefined) last.push(...piece);
		else out.push(piece);
	}
	return out;
}
