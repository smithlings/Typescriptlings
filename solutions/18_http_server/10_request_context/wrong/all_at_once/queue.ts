// Wrong: starts every label at once, although there is one printer
// Caught by: labels are printed one at a time
/** Handles its own errors, so it never rejects. */
export type Job = () => Promise<void>;

/** Runs jobs one after the other, because there is only one label printer. */
export class Queue {
	add(job: Job): void {
		void job();
	}
}
