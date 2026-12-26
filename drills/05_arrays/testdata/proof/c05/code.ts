function isUnbroken(seats: readonly number[]): boolean {
	const sorted = seats.toSorted();
	return sorted.every((seat, i) => i === 0 || seat === sorted[i - 1]! + 1);
}

export { isUnbroken };
