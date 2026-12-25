// Wrong: starts counting again only after a success, so the call after a failure has too few attempts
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
			const result = operation();
			attempt = 0;
			return result;
		} catch (err) {
			if (attempt >= attempts || !isRetryable(err)) throw err;
		}
	}
}
