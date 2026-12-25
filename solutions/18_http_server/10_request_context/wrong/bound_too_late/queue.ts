// Wrong: binds the job when the loop runs it, and by then the store is the one of the loop
// Caught by: a label carries the id of the request that queued it
import { AsyncLocalStorage } from "node:async_hooks";

/** Handles its own errors, so it never rejects. */
export type Job = () => Promise<void>;

/** Runs jobs one after the other, because there is only one label printer. */
export class Queue {
	#jobs: Job[] = [];
	#busy = false;

	add(job: Job): void {
		this.#jobs.push(job);
		if (!this.#busy) void this.#work();
	}

	async #work(): Promise<void> {
		this.#busy = true;
		for (let job = this.#jobs.shift(); job !== undefined; job = this.#jobs.shift()) await AsyncLocalStorage.bind(job)();
		this.#busy = false;
	}
}
