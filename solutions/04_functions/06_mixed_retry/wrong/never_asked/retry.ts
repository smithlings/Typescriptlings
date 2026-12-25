// Wrong: has its own count and retries permanent errors
// Caught by: an error that is not retryable is thrown at once
export interface RetryOptions {
	attempts?: number;
	/** Whether an error is worth another try. Defaults to every error. */
	isRetryable?: (err: unknown) => boolean;
}

export function retry<T>(operation: () => T, { attempts = 3 }: RetryOptions = {}): T {
	for (let attempt = 1; ; attempt++) {
		try {
			return operation();
		} catch (err) {
			if (attempt >= attempts) throw err;
		}
	}
}
