// @acme/quota is a small fixed-window rate limiter that API handlers import:
// each key (an API token, a customer id) may make `limit` calls per window.
// It is a library, so everything it hands out is a promise to callers: the
// error they catch, the usage numbers they read, the clock they can replace
// in their tests. This version passes its own happy-path tests, but three
// of those promises are broken, one of them in a way chapter 24 covers.
//
// Done when: `createLimiter` returns a `Limiter` that runs on the clock
// given as `now`, rejects a call over the limit with a `QuotaExceededError`
// carrying the key and how long until the window resets, and whose `usage`
// cannot be used to change the limiter's count.
export interface LimiterOptions {
	/** Calls allowed per key per window. */
	limit: number;
	/** Window length in milliseconds. Default one minute. */
	windowMs?: number;
	/** Current time in epoch milliseconds. Default Date.now. */
	now?: () => number;
}

export interface Usage {
	readonly count: number;
	readonly resetsAt: number;
}

export interface Limiter {
	/** Counts one call for key, or throws QuotaExceededError. */
	take(key: string): void;
	usage(key: string): Usage | undefined;
}

export class QuotaExceededError extends Error {
	override readonly name = "QuotaExceededError";
	readonly key: string;
	readonly retryAfterMs: number;

	constructor(key: string, retryAfterMs: number) {
		super(`quota exceeded for ${key}; retry in ${retryAfterMs} ms`);
		this.key = key;
		this.retryAfterMs = retryAfterMs;
	}
}

export function createLimiter(options: LimiterOptions): Limiter {
	const { limit } = options;
	const windowMs = options.windowMs ?? 60_000;
	const now = options.now ?? Date.now;
	const windows = new Map<string, { count: number; resetsAt: number }>();

	return {
		take(key) {
			const time = now();
			let window = windows.get(key);
			if (window === undefined || time >= window.resetsAt) {
				window = { count: 0, resetsAt: time + windowMs };
				windows.set(key, window);
			}
			if (window.count >= limit) {
				throw new QuotaExceededError(key, window.resetsAt - time);
			}
			window.count++;
		},
		usage(key) {
			const window = windows.get(key);
			return window && Object.freeze({ count: window.count, resetsAt: window.resetsAt });
		},
	};
}
