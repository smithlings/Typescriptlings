class PreviewLinks {
	readonly #now: () => number;

	constructor(now: () => number = Date.now) {
		this.#now = now;
	}

	works(sentAt: number): boolean {
		return this.#now() - sentAt <= 48 * 60 * 60 * 1000;
	}
}

export { PreviewLinks };
