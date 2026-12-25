// Wrong: keeps the ids apart, and logs a label under the request that started the queue
// Caught by: a label carries the id of the request that queued it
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
		for (let job = this.#jobs.shift(); job !== undefined; job = this.#jobs.shift()) await job();
		this.#busy = false;
	}
}
