// Wrong: sets one shared count to 0 at the start, so a retry inside an operation resets the outer one
// Caught by: a retry inside an operation has a count of its own
export interface RetryOptions {
	attempts?: number;
	/** Whether an error is worth another try. Defaults to every error. */
	isRetryable?: (err: unknown) => boolean;
}

let attempt = 0;

export function retry<T>(operation: () => T, { attempts = 3, isRetryable = () => true }: RetryOptions = {}): T {
	attempt = 0;
	while (true) {
		attempt++;
		try {
			return operation();
		} catch (err) {
			if (attempt >= attempts || !isRetryable(err)) throw err;
		}
	}
}
