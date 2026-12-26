// Wrong: the first list ends and deletes the controller that belongs to the second start of the episode
// Caught by: stage 2: the x works on an episode that was cancelled and started again at once
/** Loads one episode and resolves with the name of its file. Given a signal, it stops and rejects when that aborts. */
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;

export type Result = { episode: string; state: "done"; file: string } | { episode: string; state: "failed"; error: unknown } | { episode: string; state: "cancelled" };

export class Downloads {
	readonly #load: Load;
	readonly #open = new Map<string, AbortController>();

	constructor(load: Load) {
		this.#load = load;
	}

	cancel(episode: string): void {
		this.#open.get(episode)?.abort();
	}

	async start(episodes: readonly string[], { signal }: { signal?: AbortSignal } = {}): Promise<Result[]> {
		const jobs = episodes.map((episode) => {
			const own = new AbortController();
			this.#open.set(episode, own);
			return { episode, own, signal: signal ? AbortSignal.any([own.signal, signal]) : own.signal };
		});
		const results: Result[] = [];
		const queue = jobs.entries();
		const worker = async (): Promise<void> => {
			for (const [i, { episode, own, signal }] of queue) {
				try {
					signal.throwIfAborted();
					results[i] = { episode, state: "done", file: await this.#load(episode, signal) };
				} catch (error) {
					results[i] = signal.aborted ? { episode, state: "cancelled" } : { episode, state: "failed", error };
				} finally {
					if (own) this.#open.delete(episode);
				}
			}
		};
		await Promise.all([worker(), worker(), worker()]);
		return results;
	}
}
