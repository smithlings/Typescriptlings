// Sound: passes the signal of the list on to the controller of each episode by hand, where AbortSignal.any would do it. `load` then only ever sees one signal, but the listener has to be taken off again
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;
export type Result =
	| { episode: string; state: "done"; file: string }
	| { episode: string; state: "failed"; error: unknown }
	| { episode: string; state: "cancelled" };
interface Item {
	episode: string;
	stop: AbortController;
}
export class Downloads {
	readonly #load: Load;
	readonly #items = new Set<Item>();
	constructor(load: Load) {
		this.#load = load;
	}
	cancel(episode: string): void {
		for (const item of this.#items) if (item.episode === episode) item.stop.abort();
	}
	async start(episodes: readonly string[], { signal }: { signal?: AbortSignal } = {}): Promise<Result[]> {
		const items = episodes.map((episode): Item => ({ episode, stop: new AbortController() }));
		for (const item of items) this.#items.add(item);
		const close = (): void => {
			for (const item of items) item.stop.abort();
		};
		if (signal?.aborted) close();
		else signal?.addEventListener("abort", close);
		const results: Result[] = [];
		let next = 0;
		const worker = async (): Promise<void> => {
			while (next < items.length) {
				const i = next++;
				const item = items[i];
				if (item !== undefined) results[i] = await this.#one(item);
			}
		};
		await Promise.all([worker(), worker(), worker()]);
		signal?.removeEventListener("abort", close);
		return results;
	}
	async #one({ episode, stop }: Item): Promise<Result> {
		if (stop.signal.aborted) return { episode, state: "cancelled" };
		try {
			return { episode, state: "done", file: await this.#load(episode, stop.signal) };
		} catch (error) {
			return stop.signal.aborted ? { episode, state: "cancelled" } : { episode, state: "failed", error };
		} finally {
			for (const item of this.#items) if (item.stop === stop) this.#items.delete(item);
		}
	}
}
