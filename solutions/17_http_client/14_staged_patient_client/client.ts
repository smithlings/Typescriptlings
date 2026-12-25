// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines you changed, next to the number for one good solution.
//
// The app of an animal shelter runs on phones, and the line is bad. It loads the animals,
// moves a visit to another day and gives money. Most failures are over in a second, so the
// app should try again. But a request that got no answer may still have done its work: only
// the answer was lost. So there are two questions. Did it fail? And may it arrive twice?
//
//	GET, HEAD, OPTIONS    change nothing
//	PUT, DELETE           change something, and twice is the same as once
//	POST, PATCH           may do it twice: two gifts
//
// A server can offer a way out. The client puts a name of its own on a request, in the header
// `Idempotency-Key`, and the server does the work of one name once.
//
// Done when: `fetch` of the `PatientClient` passes the tests of every stage. In stage 1 it sends
// a request, and tries again after a failure that may pass:
//  - That is an answer with 429, 502, 503 or 504, or a `Send` that rejects. Every other answer
//    goes to the caller at once.
//  - It sends each request four times at most, and waits 500, 1000 and 2000 ms in between,
//    on its `Clock`. After the last try the caller gets what that try brought: its answer or its
//    error.
//  - A request that may do its work twice is sent once, unless it has an `Idempotency-Key`.
//  - Every try has the same method, headers and body. `request.clone()` makes a copy of a request.
//  - An answer that the caller does not get may still have a body on its way, and that keeps a
//    connection busy. So read it, or cancel it with `answer.body?.cancel()`.
//  - When the signal of the request aborts, there is no other try, and the caller gets its reason.
/** Sends a request once, as `fetch` does. Rejects without an answer, or when the request's signal aborts. */
export type Send = (request: Request) => Promise<Response>;

/** The time, and a way to wait. The tests bring one of their own, so that nobody has to wait for real. */
export interface Clock {
	/** Milliseconds since 1970, like Date.now(). */
	now(): number;
	/** Resolves after so many milliseconds. Rejects with the reason of the signal when that aborts before. */
	sleep(ms: number, signal?: AbortSignal): Promise<void>;
}

const TEMPORARY = new Set([429, 502, 503, 504]);
const REPEATABLE = new Set(["GET", "HEAD", "OPTIONS", "PUT", "DELETE"]);
const TRIES = 4; // RFC 9110 advises one automatic repeat at most. On a bad line, three are common

function mayArriveTwice(request: Request): boolean {
	return REPEATABLE.has(request.method) || request.headers.has("idempotency-key");
}

export class PatientClient {
	readonly #send: Send;
	readonly #clock: Clock;

	constructor(send: Send, clock: Clock) {
		this.#send = send;
		this.#clock = clock;
	}

	async fetch(request: Request, limitMs = 20_000): Promise<Response> {
		const end = this.#clock.now() + limitMs;
		const late = new AbortController();
		const over = new AbortController();
		this.#clock.sleep(limitMs, over.signal).then(
			() => late.abort(new DOMException(`no answer within ${limitMs} ms`, "TimeoutError")),
			() => undefined, // the answer was there before
		);
		try {
			return await this.#tryUntil(end, request, AbortSignal.any([request.signal, late.signal]));
		} finally {
			over.abort();
		}
	}

	async #tryUntil(end: number, request: Request, signal: AbortSignal): Promise<Response> {
		const tries = mayArriveTwice(request) ? TRIES : 1;
		for (let n = 1; ; n++) {
			let answer: Response | undefined;
			let error: unknown;
			try {
				answer = await this.#send(new Request(request.clone(), { signal }));
				if (!TEMPORARY.has(answer.status)) return answer;
			} catch (err) {
				signal.throwIfAborted();
				error = err;
			}
			const ms = waitMs(n, answer, this.#clock.now());
			if (n === tries || this.#clock.now() + ms >= end) {
				if (answer === undefined) throw error;
				return answer;
			}
			await answer?.body?.cancel(); // nobody reads this one, and its connection can be used again
			await this.#clock.sleep(ms, signal);
		}
	}
}

/** Our own wait, or the one that the server asks for if that is longer. */
function waitMs(n: number, answer: Response | undefined, now: number): number {
	const own = 250 * 2 ** n;
	const asked = answer?.headers.get("retry-after") ?? "";
	const ms = /^\d+$/.test(asked) ? Number(asked) * 1000 : Date.parse(asked) - now;
	return Math.max(own, ms || 0); // NaN for a text that is neither
}
