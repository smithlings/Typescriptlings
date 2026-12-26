interface Sale {
	bread: string;
	count: number;
}

function bestSellers(sales: readonly Sale[]): Sale[] {
	return sales
		.filter((sale) => sale.count > 0)
		.sort((a, b) => b.count - a.count)
		.slice(0, 3);
}

export { bestSellers };
