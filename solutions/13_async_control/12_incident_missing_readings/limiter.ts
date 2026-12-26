/** Counts the requests of one second. The partner refuses everything above `perSecond`. */
export class Limiter {
	readonly #perSecond: number;
	readonly #sleep: (ms: number) => Promise<void>;
	#used = 0;
	#second: Promise<void> | undefined;

	constructor(perSecond: number, sleep: (ms: number) => Promise<void>) {
		this.#perSecond = perSecond;
		this.#sleep = sleep;
	}

	isFull(): boolean {
		return this.#used >= this.#perSecond;
	}

	/** Call it for each request. The first one starts the second. */
	use(): void {
		this.#used++;
		// then() calls the function when the promise has resolved.
		this.#second ??= this.#sleep(1000).then(() => {
			this.#used = 0;
			this.#second = undefined;
		});
	}

	/** Resolves when this second is over. */
	async nextSecond(): Promise<void> {
		await this.#second;
	}
}
