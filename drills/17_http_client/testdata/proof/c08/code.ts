interface CarPark {
	name: string;
	free(): Promise<number | undefined>;
}

async function boardLines(carParks: readonly CarPark[]): Promise<string[]> {
	const board: string[] = [];
	for (const carPark of carParks) {
		const free = await carPark.free();
		board.push(`${carPark.name}: ${free ?? "?"}`);
	}
	return board;
}

export { boardLines };
