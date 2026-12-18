// The audit service takes events one at a time and sends them to storage
// in batches, which costs one write instead of dozens. A request handler
// adds a few events as it goes, with awaits in between, and every caller
// gets a promise that settles when its event is stored, or fails to be.
// This exercise mixes ideas from this chapter: read it, predict, then
// make it right.
//
//	const stored = audit.add({ action: "invoice.paid" });
//	await stored;
//
// Done when: every event `add`ed during one turn of the event loop,
// awaits included, goes to storage in one batch, sent once that turn is
// over, and when a batch fails, each of its `add` promises rejects with
// that error and nothing is left unhandled. `Batcher` keeps its constructor.
interface Waiting<T> {
	item: T;
	resolve: () => void;
	reject: (reason: unknown) => void;
}

export class Batcher<T> {
	readonly #send: (batch: T[]) => Promise<void>;
	#queue: Waiting<T>[] = [];

	constructor(send: (batch: T[]) => Promise<void>) {
		this.#send = send;
	}

	add(item: T): Promise<void> {
		return new Promise((resolve, reject) => {
			this.#queue.push({ item, resolve, reject });
			// A timer runs after every pending microtask, so adds that come
			// after an await in the same turn still make this batch.
			if (this.#queue.length === 1) setTimeout(() => this.#flush(), 0);
		});
	}

	#flush(): void {
		const waiting = this.#queue;
		this.#queue = [];
		this.#send(waiting.map((w) => w.item)).then(
			() => {
				for (const w of waiting) w.resolve();
			},
			(err: unknown) => {
				for (const w of waiting) w.reject(err);
			},
		);
	}
}
