interface Line {
	product: string;
	pieces: number;
}

async function missing(lines: readonly Line[], inStock: (product: string) => Promise<number>): Promise<string[]> {
	const stock = await Promise.all(lines.map((line) => inStock(line.product)));
	return lines.filter((line, i) => line.pieces > stock[i]!).map((line) => line.product);
}

export { missing };
