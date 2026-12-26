// Wrong: the timer is cleared only when the work succeeds
// Caught by: work that fails first rejects with its own error, and its timer is cleared
export class TimeoutError extends Error {
	override name = "TimeoutError";
}

export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timedOut = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new TimeoutError(`timed out after ${ms}ms`)), ms);
	});
	const value = await Promise.race([work, timedOut]);
	clearTimeout(timer);
	return value;
}
