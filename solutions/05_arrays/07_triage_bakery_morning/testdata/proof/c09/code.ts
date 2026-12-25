function flourSlip(sacks: readonly number[]): string {
	const kilos = sacks.reduce((sum, sack) => sum + sack, 0);
	return `${kilos.toFixed(1)} kg of flour`;
}

export { flourSlip };
