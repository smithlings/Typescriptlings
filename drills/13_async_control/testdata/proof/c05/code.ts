async function rateAll(pictures: readonly string[], rate: (picture: string) => number): Promise<number[]> {
	const ratings: number[] = [];
	for (const [i, picture] of pictures.entries()) {
		ratings.push(rate(picture));
		if (i % 100 === 99) await Promise.resolve();
	}
	return ratings;
}

export { rateAll };
