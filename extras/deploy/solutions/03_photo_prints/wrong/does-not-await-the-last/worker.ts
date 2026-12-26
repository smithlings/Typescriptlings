// Wrong: the job that is given back at the end may never arrive
// Caught by: work waits for giveBack, also after the limit and for a job that comes late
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
				void lab.giveBack(job);
				return;
			}
			const print = lab.print(job, over.signal).then(
				() => "printed" as const,
				() => "failed" as const,
			);
			if ((await Promise.race([print, timeIsUp])) === "printed") await lab.done(job);
			else await lab.giveBack(job);
		}
	} finally {
		clearTimeout(timer);
		stopping.removeEventListener("abort", onStop);
	}
}
