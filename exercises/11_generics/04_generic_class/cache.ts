// I AM NOT DONE

// A class can take type parameters too. The cache below stores any kind of
// value, and each instance remembers which kind, so get() needs no cast:
//
//	const sessions = new TtlCache<Session>(60_000, Date.now);
//	sessions.get("abc"); // Session | undefined
//
// The clock is passed in rather than read from Date.now inside, so a test
// can move time forward without waiting. Expired entries must not come back.
//
// TODO:
//  1. Make TtlCache generic in the value type V.
//  2. Treat an entry as expired once ttlMs has passed since it was set.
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
