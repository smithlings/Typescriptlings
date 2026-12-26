// I AM NOT DONE

// A class can take type parameters too. The cache below stores unknown, so
// every get() needs a cast at the call site, and a cast to the wrong type
// compiles. Each instance should remember which kind of value it holds:
//
//	const queue = new Queue<EmailJob>();
//	queue.take(); // EmailJob | undefined
//
// The clock is passed in rather than read from Date.now inside, so a test can
// move time forward without waiting.
//
// Done when: a `TtlCache` made for one value type gives that type back from
// get(), returns an entry until its ttl has passed, and has forgotten it once
// exactly ttl milliseconds have passed since it was set.
export class TtlCache {
	readonly #entries = new Map<string, { value: unknown; expiresAt: number }>();
	readonly #ttlMs: number;
	readonly #now: () => number;

	constructor(ttlMs: number, now: () => number) {
		this.#ttlMs = ttlMs;
		this.#now = now;
	}

	set(key: string, value: unknown): void {
		this.#entries.set(key, { value, expiresAt: this.#now() + this.#ttlMs });
	}

	get(key: string): unknown {
		const entry = this.#entries.get(key);
		if (entry === undefined) return undefined;
		if (this.#now() > entry.expiresAt) {
			this.#entries.delete(key);
			return undefined;
		}
		return entry.value;
	}
}
