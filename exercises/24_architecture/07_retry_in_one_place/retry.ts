/**
 * Calls op up to `attempts` times and returns the first success, or throws
 * the last error. A real one waits between attempts, with backoff and
 * jitter; this one does not, to keep the exercise free of timers.
 */
export async function retry<T>(op: () => Promise<T>, attempts: number): Promise<T> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await op();
		} catch (err) {
			if (attempt >= attempts) throw err;
		}
	}
}
