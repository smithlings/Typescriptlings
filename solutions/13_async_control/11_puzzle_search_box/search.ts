// "While I type, an old slow answer must never replace a newer one."
//
// A shop for garden seeds has a search box. `type` is called after every key, with
// the whole text that is in the box now. Enter counts as a key too: the text is the
// same, and somebody wants to know it anew. A page can have two boxes. `ask` gets the
// seeds and what is in stock from the server, which is fast for some texts and slow for
// others. `show` puts a `View` on the page, and until the next call the page stays as it is.
//
// Done when: `SearchBox` keeps that promise, every `View` shows the `Seed` list or the
// failure that belongs to the box, and
//  - every text is asked for at once, without waiting for earlier answers or for a
//    pause in the typing. An empty box asks nothing and shows "empty" at once
//  - while the last request is on its way, no answer to an earlier one is shown
//  - when the last request fails, the page shows "failed" with its error, whatever
//    kind of error it is. The failure of an earlier request is of no interest to anybody
//  - a request that nobody needs any more is told to stop through its signal
//  - after `close`, nothing is asked and nothing is shown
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
		if (this.#last === mine) this.#show(view);
	}
}
