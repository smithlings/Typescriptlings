// Wrong: the same text again asks nothing, so Enter does not help after a failure
// Caught by: Enter asks for the same text again
export interface Seed { name: string; packets: number }
export type Ask = (text: string, signal: AbortSignal) => Promise<Seed[]>;
export type View = { state: "empty" } | { state: "found"; text: string; seeds: Seed[] } | { state: "failed"; text: string; error: unknown };
export class SearchBox {
	readonly #ask: Ask;
	readonly #show: (view: View) => void;
	#closed = false;
	#text = "";
	#last = new AbortController();
	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}
	type(text: string): void {
		if (this.#closed) return;
		if (text === this.#text) return;
		this.#text = text;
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
			if (signal.aborted) return;
			this.#show({ state: "failed", text, error });
		}
	}
}
