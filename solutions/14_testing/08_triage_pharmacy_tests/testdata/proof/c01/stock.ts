export interface Line {
	medicine: string;
	pieces: number;
	minimum: number;
}

export let toOrder = (stock: readonly Line[]): Line[] => stock.filter((line) => line.pieces < line.minimum);

export function use(other: typeof toOrder): void {
	toOrder = other;
}
