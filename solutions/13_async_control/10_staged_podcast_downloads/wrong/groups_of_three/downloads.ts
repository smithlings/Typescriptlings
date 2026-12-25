// Wrong: a slow episode holds up two free places
// Caught by: stage 1: the next episode begins when one is finished
/** Loads one episode and resolves with the name of its file. Given a signal, it stops and rejects when that aborts. */
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;

export type Result =
	| { episode: string; state: "done"; file: string }
	| { episode: string; state: "failed"; error: unknown };

const AT_ONCE = 3;

export class Downloads {
	readonly #load: Load;

	constructor(load: Load) {
		this.#load = load;
	}

	async start(episodes: readonly string[]): Promise<Result[]> {
		const results: Result[] = [];
		for (let i = 0; i < episodes.length; i += AT_ONCE) {
			results.push(...(await Promise.all(episodes.slice(i, i + AT_ONCE).map((episode) => this.#one(episode)))));
		}
		return results;
	}

	async #one(episode: string): Promise<Result> {
		try {
			return { episode, state: "done", file: await this.#load(episode) };
		} catch (error) {
			return { episode, state: "failed", error };
		}
	}
}
