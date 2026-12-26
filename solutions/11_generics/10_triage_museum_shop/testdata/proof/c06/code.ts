interface Sale {
	article: string;
	size: string;
	pieces: number;
	cents: number;
}

function total<T extends Record<keyof T, any>>(rows: readonly T[], column: keyof T): number {
	let sum = 0;
	for (const row of rows) sum += row[column];
	return sum;
}

function report(sales: readonly Sale[], column: keyof Sale): string {
	return `${column}: ${total(sales, column)}`;
}

export { report, total, type Sale };
