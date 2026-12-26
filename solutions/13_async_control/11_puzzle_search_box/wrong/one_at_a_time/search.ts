// Wrong: the next text waits until the slow request is over
// Caught by: every text is asked for at once, whatever is still on its way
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
	#next: string | undefined;
	#running: AbortController | undefined;
	#closed = false;

	constructor(ask: Ask, show: (view: View) => void) {
		this.#ask = ask;
		this.#show = show;
	}

	/** The text in the box has changed. */
	type(text: string): void {
		if (this.#closed) return;
		this.#running?.abort();
		this.#next = text === "" ? undefined : text;
		if (text === "") this.#show({ state: "empty" });
		else if (this.#running === undefined) void this.#work();
	}

	/** The customer has left the page. */
	close(): void {
		this.#closed = true;
		this.#next = undefined;
		this.#running?.abort();
	}

	async #work(): Promise<void> {
		while (this.#next !== undefined) {
			const text = this.#next;
			this.#next = undefined;
			const mine = new AbortController();
			this.#running = mine;
			let view: View;
			try {
				view = { state: "found", text, seeds: await this.#ask(text, mine.signal) };
			} catch (error) {
				view = { state: "failed", text, error };
			}
			if (!mine.signal.aborted) this.#show(view);
		}
		this.#running = undefined;
	}
}
