// Wrong: asks isRetryable, and counts all calls together
// Caught by: each call of retry has all its attempts
export interface RetryOptions {
	attempts?: number;
	/** Whether an error is worth another try. Defaults to every error. */
	isRetryable?: (err: unknown) => boolean;
}

let attempt = 0;

export function retry<T>(operation: () => T, { attempts = 3, isRetryable = () => true }: RetryOptions = {}): T {
	while (true) {
		attempt++;
		try {
			return operation();
		} catch (err) {
			if (attempt >= attempts || !isRetryable(err)) throw err;
		}
	}
}
