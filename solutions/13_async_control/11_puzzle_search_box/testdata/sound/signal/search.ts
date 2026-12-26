// Sound: asks the signal of each request whether it is still wanted. That needs no field to compare with, but every way to become old has to go through abort()
export interface Seed {
	name: string;
	packets: number;
}
export type Ask = (text: string, signal: AbortSignal) => Promise<Seed[]>;
export type View = { state: "empty" } | { state: "found"; text: string; seeds: Seed[] } | { state: "failed"; text: string; error: unknown };
export class SearchBox {
	readonly #ask: Ask;
	readonly #show: (view: View) => void;
	#closed = false;
	#last = new AbortController();
	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}
	type(text: string): void {
		if (this.#closed) return;

		this.#last.abort();
		this.#last = new AbortController();
		if (text === "") this.#show({ state: "empty" });
		else void this.#search(text, this.#last.signal);
	}
	close(): void {
		this.#closed = true;
		this.#last.abort();
	}
	async #search(text: string, signal: AbortSignal): Promise<void> {
		const view = await this.#ask(text, signal).then(
			(seeds): View => ({ state: "found", text, seeds }),
			(error: unknown): View => ({ state: "failed", text, error }),
		);
		if (!signal.aborted) this.#show(view);
	}
}
