function fewest(mistakes: readonly number[]): number | undefined {
	let best: number | undefined;
	for (const count of mistakes) {
		if (!best || count < best) best = count;
	}
	return best;
}

export { fewest };
