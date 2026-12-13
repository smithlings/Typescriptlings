// retry calls an operation until it succeeds or the attempts run out. The
// operation is a function value; retry knows nothing about what it does.
//
//	retry(() => readConfig(), { attempts: 3 })
//
// TODO:
//  1. Take options as an object with a default of 3 attempts (02).
//  2. Call isRetryable to decide whether to try again, and rethrow the
//     last error once the attempts run out.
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
