// Wrong: throws a new error with the text of the last one
// Caught by: the last error is rethrown when the attempts run out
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
			if (attempt >= attempts) throw new Error(`gave up: ${err}`);
			if (!isRetryable(err)) throw err;
		}
	}
}
