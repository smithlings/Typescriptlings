// Wrong: every list adds a listener to the signal of the window and never takes it away
// Caught by: stage 3: a finished list leaves nothing on the signal of the window
/** Loads one episode and resolves with the name of its file. Given a signal, it stops and rejects when that aborts. */
export type Load = (episode: string, signal?: AbortSignal) => Promise<string>;

export type Result = { episode: string; state: "done"; file: string } | { episode: string; state: "failed"; error: unknown } | { episode: string; state: "cancelled" };

type Job = { episode: string; stop: AbortController; result?: Result };
export class Downloads {
	readonly #load: Load;
	readonly #jobs = new Set<Job>();
	constructor(load: Load) { this.#load = load; }
	cancel(episode: string): void { for (const job of this.#jobs) if (job.episode === episode) job.stop.abort(); }
	start(episodes: readonly string[], options: { signal?: AbortSignal } = {}): Promise<Result[]> {
		const jobs: Job[] = episodes.map((episode) => ({ episode, stop: new AbortController() }));
		const waiting = [...jobs];
		const { promise, resolve } = Promise.withResolvers<Result[]>();
		const closed = (): void => { for (const job of jobs) job.stop.abort(); };
		for (const job of jobs) this.#jobs.add(job);
		let running = 0;
		const finish = (job: Job, result: Result): void => { job.result = result; this.#jobs.delete(job); };
		const pump = (): void => {
			while (running < 3) {
				const job = waiting.shift();
				if (job === undefined) break;
				const { episode, stop } = job;
				if (stop.signal.aborted) { finish(job, { episode, state: "cancelled" }); continue; }
				running++;
				this.#load(episode, stop.signal)
					.then((file) => finish(job, { episode, state: "done", file }), (error: unknown) => finish(job, stop.signal.aborted ? { episode, state: "cancelled" } : { episode, state: "failed", error }))
					.then(() => { running--; pump(); });
			}
			if (running === 0 && waiting.length === 0) {
				resolve(jobs.flatMap((job) => job.result ?? []));
			}
		};
		if (options.signal?.aborted) closed();
		else options.signal?.addEventListener("abort", closed);
		pump();
		return promise;
	}
}
