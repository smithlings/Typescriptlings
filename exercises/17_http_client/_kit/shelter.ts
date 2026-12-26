// The server of the animal shelter and a clock, for the tests of 14_staged_patient_client.
import { setImmediate as turn } from "node:timers/promises";

/** A clock that jumps to the next moment for which somebody waits, once nothing else moves. */
export class TestClock {
	static readonly start = Date.parse("2026-03-02T08:00:00Z");
	#now = TestClock.start;
	#sleepers: { at: number; wake: () => void }[] = [];

	now(): number {
		return this.#now;
	}

	get sleeping(): number {
		return this.#sleepers.length;
	}

	sleep(ms: number, signal?: AbortSignal): Promise<void> {
		if (signal?.aborted) return Promise.reject(signal.reason);
		const { promise, resolve, reject } = Promise.withResolvers<void>();
		const sleeper = { at: this.#now + Math.max(0, ms), wake: resolve };
		this.#sleepers.push(sleeper);
		signal?.addEventListener("abort", () => {
			this.#sleepers = this.#sleepers.filter((other) => other !== sleeper);
			reject(signal.reason);
		});
		return promise;
	}

	/** Lets the time run until the work is over, and says how it ended and when. */
	async run(work: Promise<Response>): Promise<{ ended: string; ms: number }> {
		let ended: string | undefined;
		work.then(
			async (res) => {
				const body = await res.text().catch((err: unknown) => `and its body cannot be read: ${String(err)}`);
				ended = `${res.status} ${body}`.trim();
			},
			(err: unknown) => {
				ended = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
			},
		);
		while (true) {
			for (let i = 0; i < 30 && ended === undefined; i++) await turn();
			if (ended !== undefined) return { ended, ms: this.#now - TestClock.start };
			const next = this.#sleepers.toSorted((a, b) => a.at - b.at)[0];
			if (next === undefined) return { ended: "never: nobody waits on the clock, and there is no answer", ms: this.#now - TestClock.start };
			this.#sleepers = this.#sleepers.filter((other) => other !== next);
			this.#now = next.at;
			next.wake();
		}
	}
}

/**
 * Every request of a test. A `Request` holds on to the signal it was given only weakly: when the
 * garbage collector takes a request that nobody holds, its own signal never aborts.
 */
const held: Request[] = [];

/** What the server does with one request: a status, a status with headers, or no answer at all. */
export type Reply = number | { status: number; headers: Record<string, string> } | Error | "hangs";

/** Gives these replies one after the other, and the last one again and again. */
export class Shelter {
	readonly clock = new TestClock();
	/** Each request: when it came, in ms from the start, and what was in it. */
	readonly seen: { ms: number; method: string; body: string; headers: Headers }[] = [];
	/** The numbers of the answers whose body was neither read nor cancelled. */
	readonly open = new Set<number>();
	readonly #replies: Reply[];
	/** How long the server thinks before each answer. */
	readonly #thinksMs: number;

	constructor(replies: Reply[], thinksMs = 0) {
		this.#replies = replies;
		this.#thinksMs = thinksMs;
	}

	readonly send = async (request: Request): Promise<Response> => {
		const { method, headers, signal } = request;
		held.push(request);
		signal.throwIfAborted();
		this.seen.push({ ms: this.clock.now() - TestClock.start, method, headers, body: await request.text() });
		const number = this.seen.length;
		if (number > 50) throw new Error("more than 50 requests");
		const reply = this.#replies[number - 1] ?? this.#replies.at(-1) ?? 200;
		if (reply === "hangs") {
			const { promise, reject } = Promise.withResolvers<never>();
			signal.addEventListener("abort", () => reject(signal.reason));
			signal.throwIfAborted();
			return promise;
		}
		if (this.#thinksMs > 0) await this.clock.sleep(this.#thinksMs, signal);
		if (reply instanceof Error) throw reply;
		const { status, headers: extra } = typeof reply === "number" ? { status: reply, headers: {} } : reply;
		const empty = status === 204 || status === 304;
		return new Response(empty ? null : this.#body(number, signal), { status, headers: extra });
	};

	/** The body arrives when somebody reads it. Until then the signal of the request can still end it, as with `fetch`. */
	#body(number: number, signal: AbortSignal): ReadableStream<Uint8Array> {
		this.open.add(number);
		return new ReadableStream(
			{
				start: (controller) => {
					signal.addEventListener("abort", () => {
						if (this.open.delete(number)) controller.error(signal.reason);
					});
				},
				pull: (controller) => {
					this.open.delete(number);
					controller.enqueue(new TextEncoder().encode(`answer ${number}`));
					controller.close();
				},
				cancel: () => void this.open.delete(number),
			},
			{ highWaterMark: 0 },
		);
	}

	get times(): number[] {
		return this.seen.map(({ ms }) => ms);
	}
}

export function ask(method: string, init: RequestInit = {}): Request {
	const request = new Request("https://shelter.example/animals", { ...init, method });
	held.push(request);
	const clone = request.clone.bind(request);
	request.clone = () => {
		const copy = clone();
		held.push(copy);
		return copy;
	};
	return request;
}
