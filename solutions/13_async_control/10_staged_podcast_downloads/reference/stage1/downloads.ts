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

export type Result = { episode: string; state: "done"; file: string } | { episode: string; state: "failed"; error: unknown };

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
		try {
			return { episode, state: "done", file: await this.#load(episode) };
		} catch (error) {
			return { episode, state: "failed", error };
		}
	}
}
