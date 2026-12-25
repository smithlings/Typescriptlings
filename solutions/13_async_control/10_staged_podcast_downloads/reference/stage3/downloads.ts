// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// A podcast app downloads episodes for the train. `start` gets a list of
// different episodes and loads them with `load`, never more than three at a time.
// When one is finished, the next one begins. It resolves when nothing is left to
// do, with one `Result` for each episode in the order of the list. An episode that
// cannot be loaded is "failed" and does not disturb the others.
//
// Done when: `Downloads` passes the tests of every stage, with a `Result` for each
// episode. `Network` in network.ts belongs to the tests and stays as it is.
/** Loads one episode and resolves with the name of its file. Given a signal, it stops and rejects when that aborts. */
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;

export type Result =
	| { episode: string; state: "done"; file: string }
	| { episode: string; state: "failed"; error: unknown }
	| { episode: string; state: "cancelled" };

/** One episode of one list. Two windows can ask for the same episode, so its name is not enough to find it. */
interface Job {
	episode: string;
	cancel: AbortController;
}

const AT_ONCE = 3;

export class Downloads {
	readonly #load: Load;
	/** Every job that is waiting or being loaded, of all lists. */
	readonly #open = new Set<Job>();

	constructor(load: Load) {
		this.#load = load;
	}

	/** When signal aborts, everything that is not finished is cancelled. */
	async start(episodes: readonly string[], { signal }: { signal?: AbortSignal } = {}): Promise<Result[]> {
		const jobs: Job[] = episodes.map((episode) => ({ episode, cancel: new AbortController() }));
		for (const job of jobs) this.#open.add(job);

		const results: Result[] = new Array(jobs.length);
		let next = 0;
		const worker = async (): Promise<void> => {
			while (next < jobs.length) {
				const i = next++;
				const job = jobs[i]!;
				results[i] = await this.#one(job.episode, signal ? AbortSignal.any([job.cancel.signal, signal]) : job.cancel.signal);
				this.#open.delete(job);
			}
		};
		await Promise.all(Array.from({ length: AT_ONCE }, worker));
		return results;
	}

	/** Stops this episode, or takes it out of the queue. A finished one stays as it is. */
	cancel(episode: string): void {
		for (const job of this.#open) if (job.episode === episode) job.cancel.abort();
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
