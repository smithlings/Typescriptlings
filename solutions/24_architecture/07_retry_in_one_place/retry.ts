/**
 * Calls op up to `attempts` times and returns the first success, or throws
 * the last error. Two things are simpler here than in real code: it does not
 * wait between attempts, and it repeats after every error. A real one waits,
 * with backoff and jitter, and gives up at once on an answer that will not
 * change, such as 400 or 404.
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
