function chipOnCard(message: string): string {
	const reading: { chip: number } = JSON.parse(message);
	return String(reading.chip);
}

export { chipOnCard };
