interface Bottle {
	name: string;
	year: number;
}

function yearsInStock(bottles: readonly Bottle[]): number[] {
	return bottles
		.map((bottle) => bottle.year)
		.filter((year, i, all) => all.indexOf(year) === i)
		.toSorted();
}

export { yearsInStock };
