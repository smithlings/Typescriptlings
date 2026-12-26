// Wrong: remembers the x of a waiting episode by its name, and the next start forgets it for the old list too
// Caught by: stage 2: a new start does not bring back what was cancelled in the list before
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;
export type Result =
	| { episode: string; state: "done"; file: string }
	| { episode: string; state: "failed"; error: unknown }
	| { episode: string; state: "cancelled" };
export class Downloads {
	readonly #load: Load;
	readonly #running = new Map<string, Set<AbortController>>();
	readonly #waiting = new Map<string, number>();
	readonly #cancelled = new Set<string>();
	constructor(load: Load) {
		this.#load = load;
	}
	cancel(episode: string): void {
		for (const c of this.#running.get(episode) ?? []) c.abort();
		if ((this.#waiting.get(episode) ?? 0) > 0) this.#cancelled.add(episode);
	}
	async start(episodes: readonly string[], { signal }: { signal?: AbortSignal } = {}): Promise<Result[]> {
		for (const episode of episodes) {
			this.#cancelled.delete(episode);
			this.#waiting.set(episode, (this.#waiting.get(episode) ?? 0) + 1);
		}
		const mine = new Set<AbortController>();
		const close = (): void => {
			for (const c of mine) c.abort();
		};
		signal?.addEventListener("abort", close);
		const results: Result[] = [];
		let next = 0;
		const one = async (episode: string): Promise<Result> => {
			this.#waiting.set(episode, (this.#waiting.get(episode) ?? 1) - 1);
			if (signal?.aborted || this.#cancelled.has(episode)) return { episode, state: "cancelled" };
			const c = new AbortController();
			mine.add(c);
			const all = this.#running.getOrInsertComputed(episode, () => new Set());
			all.add(c);
			try {
				return { episode, state: "done", file: await this.#load(episode, c.signal) };
			} catch (error) {
				return c.signal.aborted ? { episode, state: "cancelled" } : { episode, state: "failed", error };
			} finally {
				all.delete(c);
				mine.delete(c);
			}
		};
		const worker = async (): Promise<void> => {
			while (next < episodes.length) {
				const i = next++;
				results[i] = await one(episodes[i] ?? "");
			}
		};
		await Promise.all([worker(), worker(), worker()]);
		signal?.removeEventListener("abort", close);
		return results;
	}
}
