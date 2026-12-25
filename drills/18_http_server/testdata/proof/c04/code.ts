function tipNote(cents: readonly number[]): string {
	let total = 0;
	for (const evening of cents) total += evening;
	return `Tips this month: ${(total / 100).toFixed(2)} €`;
}

export { tipNote };
