// retry calls an operation until it succeeds or the attempts run out. The
// operation is a function value; retry knows nothing about what it does, so
// the caller says which errors are worth another try.
//
//	retry(() => readConfig(), { attempts: 3 })
//
// TODO:
//  1. Keep the options object and its defaults (02).
//  2. Give every call of retry its own attempts (03).
//  3. Ask the caller whether each error is worth another try (05).
//
// Done when: `retry` returns the operation's first success:
//  - When the attempts run out, it throws the last error itself, not a new one.
//  - It gives up on a permanent error after one call, and throws that error.
//  - Each call of `retry` counts its own attempts, even a call that is made
//    inside another one's operation.
export interface RetryOptions {
	attempts?: number;
	/** Whether an error is worth another try. Defaults to every error. */
	isRetryable?: (err: unknown) => boolean;
}

/** `T` stands for the type that the operation returns, whatever it is. `retry` returns the same. */
export function retry<T>(operation: () => T, { attempts = 3, isRetryable = () => true }: RetryOptions = {}): T {
	for (let attempt = 1; ; attempt++) {
		try {
			return operation();
		} catch (err) {
			if (attempt >= attempts || !isRetryable(err)) throw err;
		}
	}
}
