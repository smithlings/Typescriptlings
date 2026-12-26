export class Shelf {
	readonly #pieces = new Map<string, number>();

	pieces(medicine: string): number {
		return this.#pieces.get(medicine) ?? 0;
	}

	receive(medicine: string, pieces: number): void {
		this.#pieces.set(medicine, this.pieces(medicine) + pieces);
	}

	sell(medicine: string, pieces: number): void {
		this.#pieces.set(medicine, this.pieces(medicine) - pieces);
	}
}
