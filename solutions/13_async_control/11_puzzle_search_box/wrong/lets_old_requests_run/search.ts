// Wrong: the page is right, but the server works on for answers that nobody reads
// Caught by: a request that nobody needs any more is told to stop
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
	#count = 0;
	#closed = false;

	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}

	/** The text in the box has changed. */
	type(text: string): void {
		const mine = ++this.#count;
		if (this.#closed) return;
		if (text === "") this.#show({ state: "empty" });
		else void this.#search(text, mine);
	}

	/** The customer has left the page. */
	close(): void {
		this.#closed = true;
		this.#count++;
	}

	async #search(text: string, mine: number): Promise<void> {
		let view: View;
		try {
			view = { state: "found", text, seeds: await this.#ask(text, new AbortController().signal) };
		} catch (error) {
			view = { state: "failed", text, error };
		}
		if (this.#count === mine) this.#show(view);
	}
}
