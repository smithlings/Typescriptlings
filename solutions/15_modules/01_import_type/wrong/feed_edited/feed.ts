/** What one unit of a currency is worth in another. */
export interface Rate {
	to: string;
	value: number;
}

export function subscribe(onRate: (rate: Rate) => void): void {
	onRate({ to: "USD", value: 1.1 });
}
