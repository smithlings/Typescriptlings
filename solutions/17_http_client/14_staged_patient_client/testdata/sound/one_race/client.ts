// Sound: calls itself for the next try, with bytes in place of copies, and one Promise.race for the limit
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
const TRIES = 4;

interface Work {
	request: Request;
	body: ArrayBuffer | null;
	signal: AbortSignal;
	end: number;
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
		const signal = AbortSignal.any([request.signal, late.signal]);
		const limit = async (): Promise<never> => {
			await this.#clock.sleep(limitMs, over.signal);
			late.abort(new DOMException("the time is over", "TimeoutError"));
			throw late.signal.reason;
		};
		const work = async (): Promise<Response> => {
			const body = request.body === null ? null : await request.arrayBuffer();
			return this.#try({ request, body, signal, end }, 1);
		};
		try {
			return await Promise.race([work(), limit()]);
		} finally {
			over.abort();
		}
	}

	async #try(work: Work, n: number): Promise<Response> {
		const { request, body, signal, end } = work;
		const { method, headers } = request;
		const result = await this.#send(new Request(request.url, { method, headers, body, signal })).then(
			(answer) => ({ answer, give: () => answer }),
			(err: unknown) => ({
				answer: undefined,
				give: () => {
					throw err;
				},
			}),
		);
		signal.throwIfAborted();
		if (result.answer !== undefined && !TEMPORARY.has(result.answer.status)) return result.answer;
		const at = Math.max(this.#clock.now() + 250 * 2 ** n, askedFor(result.answer, this.#clock.now()));
		const again = n < TRIES && at < end && (REPEATABLE.has(method) || headers.has("idempotency-key"));
		if (!again) return result.give();
		await result.answer?.arrayBuffer().catch(() => undefined); // to the end, so that the connection is free again
		await this.#clock.sleep(at - this.#clock.now(), signal);
		return this.#try(work, n + 1);
	}
}

/** The moment before which the server wants no other request. */
function askedFor(answer: Response | undefined, now: number): number {
	const text = answer?.headers.get("retry-after") ?? "";
	const moment = /^[0-9]+$/.test(text) ? now + Number(text) * 1000 : new Date(text).getTime();
	return Number.isNaN(moment) ? now : moment;
}
