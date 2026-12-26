// Wrong: the timer ignores ms and fires after 1 ms
// Caught by: work that is too slow rejects with a TimeoutError
export class TimeoutError extends Error {
	override name = "TimeoutError";
}

export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timedOut = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new TimeoutError(`timed out after ${ms}ms`)), 1);
	});
	try {
		return await Promise.race([work, timedOut]);
	} finally {
		clearTimeout(timer);
	}
}
