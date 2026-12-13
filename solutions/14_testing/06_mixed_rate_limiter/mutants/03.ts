// treats windowMs as seconds, so a window lasts 1000 times too long
export interface LimiterOptions {
	/** Requests allowed per key in one window. A whole number of 1 or more. */
	limit: number;
	/** How long a window lasts, in milliseconds. Greater than 0. */
	windowMs: number;
	/** The clock, in epoch milliseconds. Defaults to Date.now; tests pass a fake. */
	now?: () => number;
}

/**
 * A fixed-window rate limiter. Each key's window opens at its first request
 * and lasts windowMs: a request at exactly start + windowMs opens a new
 * window. Each key has its own window and count. Invalid options throw a
 * RangeError.
 */
export class RateLimiter {
	readonly #limit: number;
	readonly #windowMs: number;
	readonly #now: () => number;
	readonly #windows = new Map<string, { start: number; count: number }>();

	constructor({ limit, windowMs, now = Date.now }: LimiterOptions) {
		if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`limit must be a whole number of 1 or more, got ${limit}`);
		if (!(windowMs > 0)) throw new RangeError(`windowMs must be greater than 0, got ${windowMs}`);
		this.#limit = limit;
		this.#windowMs = windowMs;
		this.#now = now;
	}

	allow(key: string): boolean {
		const t = this.#now();
		const window = this.#windows.get(key);
		if (window === undefined || t - window.start >= this.#windowMs * 1_000) {
			this.#windows.set(key, { start: t, count: 1 });
			return true;
		}
		if (window.count >= this.#limit) return false;
		window.count++;
		return true;
	}
}
