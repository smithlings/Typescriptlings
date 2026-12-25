// Wrong: shows the answer to an older text while the newer one is on its way
// Caught by: an old answer that comes first is not shown for a moment either
export interface Seed { name: string; packets: number }
export type Ask = (text: string, signal: AbortSignal) => Promise<Seed[]>;
export type View = { state: "empty" } | { state: "found"; text: string; seeds: Seed[] } | { state: "failed"; text: string; error: unknown };
export class SearchBox {
	readonly #ask: Ask;
	readonly #show: (view: View) => void;
	#count = 0;
	#shown = 0;
	#closed = false;
	#last = new AbortController();
	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}
	type(text: string): void {
		if (this.#closed) return;
		this.#last.abort();
		const n = ++this.#count;
		if (text === "") {
			this.#shown = n;
			this.#show({ state: "empty" });
			return;
		}
		this.#last = new AbortController();
		this.#ask(text, this.#last.signal).then(
			(seeds) => {
				if (this.#closed || n < this.#shown) return;
				this.#shown = n;
				this.#show({ state: "found", text, seeds });
			},
			(error: unknown) => {
				if (this.#closed || n !== this.#count) return;
				this.#shown = n;
				this.#show({ state: "failed", text, error });
			},
		);
	}
	close(): void {
		this.#closed = true;
		this.#last.abort();
	}
}
