// Wrong: there is one signal, so cancelling one episode stops every other one
// Caught by: stage 2: cancelling one that is being loaded leaves the others alone
/** Loads one episode and resolves with the name of its file. Given a signal, it stops and rejects when that aborts. */
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;

export type Result =
	| { episode: string; state: "done"; file: string }
	| { episode: string; state: "failed"; error: unknown }
	| { episode: string; state: "cancelled" };

const AT_ONCE = 3;

export class Downloads {
	readonly #load: Load;
	/** One for each episode that is waiting or being loaded. */
	readonly #open = new Map<string, AbortController>();

	constructor(load: Load) {
		this.#load = load;
	}

	/** When signal aborts, everything that is not finished is cancelled. */
	async start(episodes: readonly string[], { signal }: { signal?: AbortSignal } = {}): Promise<Result[]> {
		const shared = new AbortController();
		const jobs = episodes.map((episode) => ({ episode, cancel: shared }));
		for (const { episode, cancel } of jobs) this.#open.set(episode, cancel);

		const results: Result[] = new Array(jobs.length);
		let next = 0;
		const worker = async (): Promise<void> => {
			while (next < jobs.length) {
				const i = next++;
				const { episode, cancel } = jobs[i]!;
				results[i] = await this.#one(episode, AbortSignal.any(signal ? [cancel.signal, signal] : [cancel.signal]));
				this.#open.delete(episode);
			}
		};
		await Promise.all(Array.from({ length: AT_ONCE }, worker));
		return results;
	}

	/** Stops this episode, or takes it out of the queue. A finished one stays as it is. */
	cancel(episode: string): void {
		this.#open.get(episode)?.abort();
	}

	async #one(episode: string, signal: AbortSignal): Promise<Result> {
		if (signal.aborted) return { episode, state: "cancelled" };
		try {
			return { episode, state: "done", file: await this.#load(episode, signal) };
		} catch (error) {
			return signal.aborted ? { episode, state: "cancelled" } : { episode, state: "failed", error };
		}
	}
}
