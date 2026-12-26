// Racing a promise against a timer gives a timeout, but the timer outlives
// the race. If the work wins, the timer is still pending: it keeps the
// process alive, and in a server each request leaves one behind.
//
//	const timer = setTimeout(onIdle, 30_000);
//	clearTimeout(timer); // onIdle will not run
//
// Tests drive time with mock.timers from node:test instead of waiting:
// t.mock.timers.enable({ apis: ["setTimeout"] }), then t.mock.timers.tick(ms).
//
// Done when: `withTimeout` resolves with the work's value when it finishes
// first, rejects with a `TimeoutError` once ms have passed, and leaves no
// timer pending whichever wins.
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
