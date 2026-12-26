function isComplete(entries: readonly number[]): boolean {
	let hours = 0;
	for (const entry of entries) hours += entry;
	return hours === 8;
}

export { isComplete };
