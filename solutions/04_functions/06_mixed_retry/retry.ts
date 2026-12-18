// retry calls an operation until it succeeds or the attempts run out. The
// operation is a function value; retry knows nothing about what it does, so
// the caller says which errors are worth another try.
//
//	retry(() => readConfig(), { attempts: 3 })
//
// TODO:
//  1. Keep the options object and its defaults (02).
//  2. Ask the caller whether each error is worth another try (05).
//  3. Rethrow the last error once the attempts run out.
//
// Done when: `retry` retries until success, rethrows the last error when the
// attempts run out, and gives up on a permanent error after one call.
export interface RetryOptions {
	attempts?: number;
	/** Whether an error is worth another try. Defaults to every error. */
	isRetryable?: (err: unknown) => boolean;
}

export function retry<T>(operation: () => T, { attempts = 3, isRetryable = () => true }: RetryOptions = {}): T {
	for (let attempt = 1; ; attempt++) {
		try {
			return operation();
		} catch (err) {
			if (attempt >= attempts || !isRetryable(err)) throw err;
		}
	}
}
