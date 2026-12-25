// Wrong: the same text can be asked for twice, and the older answer fits it as well
// Caught by: a slow answer does not come back when the same text is typed again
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

export type View =
	| { state: "empty" }
	| { state: "found"; text: string; seeds: Seed[] }
	| { state: "failed"; text: string; error: unknown };

export class SearchBox {
	readonly #ask: Ask;
	readonly #show: (view: View) => void;
	/** The last request, as long as somebody waits for its answer. */
	#last: AbortController | undefined;
	#text = "";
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
		this.#text = text;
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
		if (!this.#closed && this.#text === text) this.#show(view);
	}
}
