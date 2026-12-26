// A photo lab prints pictures. The orders wait in a queue, and several workers like this one take
// them, one after the other. A worker that has taken a job is the only one that has it.
//
// With each new version, the platform stops all workers and starts new ones: SIGTERM first, and
// SIGKILL when a worker is still there after a while. Each time, a few customers never get their
// pictures. Nobody finds their jobs: the queue thinks that a worker has them, and that worker is gone.
//
// 18_http_server/06_graceful_shutdown and stage 2 of 33_on_your_own/02_ready_to_run stop a server that
// others call. New here is a worker that fetches its work: what it cannot finish, it gives back. The
// file main.ts is finished. On SIGTERM it aborts `stopping`, and the program ends when `work` is over.
// Windows has no SIGTERM. There the tests in main.test.ts are skipped, and those of `work` run.
//
// Ask yourself: In which moments can the signal arrive, and who has the job then?
//
// Done when: `work` ends without losing a `Job` of the `Lab`:
//  - Until `stopping` is aborted, it takes a job, prints it and reports it as done, one job at a time.
//    A job whose print fails is given back, and `work` goes on. When `take` has no job, it is called again.
//  - After that, it takes no new job. A print that is running may finish, and is reported as done.
//  - A `take` that is running may still bring a job for as long as `graceMs` lasts, so its signal is not
//    aborted before that. Such a job is not printed, but given back.
//  - `graceMs` milliseconds after the signal, a `take` or a `print` that still runs gets its own signal
//    aborted. The job of the print is given back. `work` waits for neither of them, because they may not listen.
//  - Each job that was taken is either done or given back, once. `done` and `giveBack` are quick and do not
//    fail, so `work` always waits for them, even when the time is up meanwhile. After the signal, `work`
//    resolves as soon as the last job is settled. Nothing of it keeps the program alive, not even the rest of
//    `graceMs`.
//
// One case is left: the lab hands out a job at the very moment when `take` is aborted. This worker never
// sees it, so the lab has to notice that nobody reports it ("The end" in extras/deploy/README.md).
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
