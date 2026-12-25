// Wrong: the limit is kept in the client, and the second call takes it from the first
// Caught by: stage 3: two calls on one client have two limits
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
const TRIES = 4; // RFC 9110 advises to repeat once at most by itself. On a bad line, three times are common

function mayArriveTwice(request: Request): boolean {
	return REPEATABLE.has(request.method) || request.headers.has("idempotency-key");
}

export class PatientClient {
	readonly #send: Send;
	readonly #clock: Clock;
	#late = new AbortController();

	constructor(send: Send, clock: Clock) {
		this.#send = send;
		this.#clock = clock;
	}

	async fetch(request: Request, limitMs = 20_000): Promise<Response> {
		const end = this.#clock.now() + limitMs;
		this.#late = new AbortController();
		const over = new AbortController();
		this.#clock.sleep(limitMs, over.signal).then(
			() => this.#late.abort(new DOMException(`no answer within ${limitMs} ms`, "TimeoutError")),
			() => undefined, // the answer was there before
		);
		try {
			return await this.#tryUntil(end, request, AbortSignal.any([request.signal, this.#late.signal]));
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
