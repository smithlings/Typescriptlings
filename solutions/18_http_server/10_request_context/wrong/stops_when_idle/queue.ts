// Wrong: never starts again once the queue was empty
// Caught by: labels are printed one at a time
import { AsyncLocalStorage } from "node:async_hooks";

/** Handles its own errors, so it never rejects. */
export type Job = () => Promise<void>;

/** Runs jobs one after the other, because there is only one label printer. */
export class Queue {
	#jobs: Job[] = [];
	#busy = false;

	add(job: Job): void {
		// The loop belongs to the request that started it, and this job to the one that adds it.
		this.#jobs.push(AsyncLocalStorage.bind(job));
		if (!this.#busy) void this.#work();
	}

	async #work(): Promise<void> {
		this.#busy = true;
		for (let job = this.#jobs.shift(); job !== undefined; job = this.#jobs.shift()) await job();
	}
}
