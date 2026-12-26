// Wrong: the print goes on after the limit, and the customer gets a message for a job that was given back
// Caught by: a print that ends after the limit is not reported any more
export interface Job {
	id: string;
}

export interface Lab {
	/** Waits a while for a job. Returns undefined when none has come. When its signal is aborted, it may reject. */
	take(signal: AbortSignal): Promise<Job | undefined>;
	/** Takes long, sometimes minutes. When it rejects, there is no picture. */
	print(job: Job, signal: AbortSignal): Promise<void>;
	/** The customer gets a message. */
	done(job: Job): Promise<void>;
	/** Another worker can take the job. */
	giveBack(job: Job): Promise<void>;
}

export async function work(lab: Lab, stopping: AbortSignal, graceMs: number): Promise<void> {
	const over = new AbortController();
	const { promise: timeIsUp, resolve: endTime } = Promise.withResolvers<"late">();
	let timer: NodeJS.Timeout | undefined;
	const onStop = (): void => {
		timer = setTimeout(() => {
			endTime("late");
			over.abort();
		}, graceMs);
	};
	if (stopping.aborted) return;
	stopping.addEventListener("abort", onStop, { once: true });

	try {
		while (!stopping.aborted) {
			const job = await Promise.race([lab.take(over.signal), timeIsUp]);
			if (job === "late") return;
			if (job === undefined) continue;
			if (stopping.aborted) {
				await lab.giveBack(job);
				return;
			}
			let reporting = false;
			const all = lab.print(job, over.signal).then(
				async () => {
					reporting = true;
					await lab.done(job);
				},
				() => lab.giveBack(job),
			);
			await Promise.race([all, timeIsUp]);
			if (reporting) await all;
			else if (over.signal.aborted) await lab.giveBack(job);
		}
	} finally {
		clearTimeout(timer);
		stopping.removeEventListener("abort", onStop);
	}
}
