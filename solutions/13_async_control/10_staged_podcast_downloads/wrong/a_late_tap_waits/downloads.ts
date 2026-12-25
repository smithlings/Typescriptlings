// Wrong: a tap on a finished episode is remembered and cancels its next start
// Caught by: stage 2: a tap that comes too late does not cancel the next start
/** Loads one episode and resolves with the name of its file. Given a signal, it stops and rejects when that aborts. */
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;

export type Result = { episode: string; state: "done"; file: string } | { episode: string; state: "failed"; error: unknown } | { episode: string; state: "cancelled" };

export class Downloads {
	readonly #load: Load;
	readonly #tapped = new Set<string>();
	readonly #running = new Map<string, AbortController>();
	constructor(load: Load) { this.#load = load; }
	cancel(episode: string): void { this.#tapped.add(episode); this.#running.get(episode)?.abort(); }
	async start(episodes: readonly string[], { signal }: { signal?: AbortSignal } = {}): Promise<Result[]> {
		const results: Result[] = [];
		const queue = episodes.entries();
		const worker = async (): Promise<void> => {
			for (const [i, episode] of queue) {
				if (this.#tapped.delete(episode) || signal?.aborted) { results[i] = { episode, state: "cancelled" }; continue; }
				const own = new AbortController();
				this.#running.set(episode, own);
				const both = signal ? AbortSignal.any([own.signal, signal]) : own.signal;
				try { results[i] = { episode, state: "done", file: await this.#load(episode, both) }; }
				catch (error) { results[i] = both.aborted ? { episode, state: "cancelled" } : { episode, state: "failed", error }; if (own.signal.aborted) this.#tapped.delete(episode); }
				finally { this.#running.delete(episode); }
			}
		};
		await Promise.all([worker(), worker(), worker()]);
		return results;
	}
}
