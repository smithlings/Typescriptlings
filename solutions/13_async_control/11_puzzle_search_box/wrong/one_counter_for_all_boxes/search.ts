// Wrong: the number of the last request is shared by all boxes
// Caught by: two boxes on one page do not disturb each other
export interface Seed { name: string; packets: number }
export type Ask = (text: string, signal: AbortSignal) => Promise<Seed[]>;
export type View = { state: "empty" } | { state: "found"; text: string; seeds: Seed[] } | { state: "failed"; text: string; error: unknown };
let latest = 0;
let last = new AbortController();
export class SearchBox {
	readonly #ask: Ask;
	readonly #show: (view: View) => void;
	#closed = false;
	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}
	type(text: string): void {
		if (this.#closed) return;
		const n = ++latest;
		last.abort();
		last = new AbortController();
		if (text === "") return this.#show({ state: "empty" });
		this.#ask(text, last.signal).then(
			(seeds) => {
				if (n === latest) this.#show({ state: "found", text, seeds });
			},
			(error: unknown) => {
				if (n === latest) this.#show({ state: "failed", text, error });
			},
		);
	}
	close(): void {
		this.#closed = true;
		latest++;
		last.abort();
	}
}
