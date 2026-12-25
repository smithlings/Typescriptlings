interface Cinema {
	name: string;
	reserve(film: string): Promise<boolean>;
}

async function nearestSeat(cinemas: readonly Cinema[], film: string): Promise<string | undefined> {
	for (const cinema of cinemas) {
		if (await cinema.reserve(film)) return cinema.name;
	}
	return undefined;
}

export { nearestSeat };
