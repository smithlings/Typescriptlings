// Wrong: takes a time limit inside ask for its own abort, and the page never says that it failed
// Caught by: a server that takes too long is a failure like any other
export interface Seed { name: string; packets: number }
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
		try {
			const seeds = await this.#ask(text, signal);
			if (!signal.aborted) this.#show({ state: "found", text, seeds });
		} catch (error) {
			if (signal.aborted || (error instanceof DOMException)) return;
			this.#show({ state: "failed", text, error });
		}
	}
}
