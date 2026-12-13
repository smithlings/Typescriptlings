// Racing a promise against a timer gives a timeout, but the timer outlives
// the race. If the work wins, the timer is still pending: it keeps the
// process alive, and in a server each request leaves one behind. Clear it
// once the race is decided:
//
//	try { return await Promise.race([work, timedOut]); } finally { clearTimeout(timer); }
//
// Tests drive time with mock.timers from node:test instead of waiting:
// t.mock.timers.enable({ apis: ["setTimeout"] }), then t.mock.timers.tick(ms).
//
// TODO:
//  1. Clear the timer whether the work or the timeout wins.
export class TimeoutError extends Error {
	override name = "TimeoutError";
}

export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timedOut = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new TimeoutError(`timed out after ${ms}ms`)), ms);
	});
	try {
		return await Promise.race([work, timedOut]);
	} finally {
		clearTimeout(timer);
	}
}
