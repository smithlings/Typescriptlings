// Wrong: an old answer is held back, but its failure appears when the box is empty
// Caught by: an empty box asks nothing, and no late answer fills the page again
export interface Seed {
	name: string;
	/** Packets on the shelf at the moment of the answer. */
	packets: number;
}

/**
 * Asks the server. When the signal aborts, a request that is still on its way
 * stops and rejects. If the answer has already left the server, it still arrives.
 */
export type Ask = (text: string, signal: AbortSignal) => Promise<Seed[]>;

export type View = { state: "empty" } | { state: "found"; text: string; seeds: Seed[] } | { state: "failed"; text: string; error: unknown };

export class SearchBox {
	readonly #ask: Ask;
	readonly #show: (view: View) => void;
	/** The last request, as long as somebody waits for its answer. */
	#last: AbortController | undefined;
	#closed = false;

	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}

	/** The text in the box has changed. */
	type(text: string): void {
		this.#last?.abort();
		this.#last = undefined;
		if (this.#closed) return;
		if (text === "") {
			this.#show({ state: "empty" });
			return;
		}
		const mine = new AbortController();
		this.#last = mine;
		void this.#search(text, mine);
	}

	/** The customer has left the page. */
	close(): void {
		this.#closed = true;
		this.#last?.abort();
		this.#last = undefined;
	}

	async #search(text: string, mine: AbortController): Promise<void> {
		let view: View;
		try {
			view = { state: "found", text, seeds: await this.#ask(text, mine.signal) };
		} catch (error) {
			view = { state: "failed", text, error };
		}
		// The signal stops most old requests, and this line stops the rest.
		if (this.#last === mine || (view.state === "failed" && this.#last === undefined && !this.#closed)) this.#show(view);
	}
}
