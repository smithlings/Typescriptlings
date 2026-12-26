// Wrong: a single error rejects the whole list, and the results of the others are lost
// Caught by: stage 1: an episode that fails does not disturb the others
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
		const results: Result[] = new Array(episodes.length);
		let next = 0;
		const worker = async (): Promise<void> => {
			while (next < episodes.length) {
				const i = next++;
				results[i] = await this.#one(episodes[i]!);
			}
		};
		await Promise.all(Array.from({ length: AT_ONCE }, worker));
		return results;
	}

	async #one(episode: string): Promise<Result> {
		return { episode, state: "done", file: await this.#load(episode) };
	}
}
