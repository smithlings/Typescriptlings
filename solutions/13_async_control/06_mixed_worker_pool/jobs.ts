// Process a queue of email jobs with a few workers. A failing job is
// recorded and the rest carry on; an abort stops the workers from taking new
// jobs.
//
// TODO:
//  1. Run at most `workers` jobs at once (03).
//  2. Record each job's failure as a value instead of rejecting the whole
//     run (12_promises/03, 10_errors).
//  3. Check the signal before taking each job (01).
export interface Job {
	id: string;
	to: string;
}

export type Outcome = { id: string; ok: true } | { id: string; ok: false; error: string };

export async function runJobs(
	jobs: readonly Job[],
	send: (job: Job) => Promise<void>,
	{ workers, signal }: { workers: number; signal: AbortSignal },
): Promise<Outcome[]> {
	const outcomes: Outcome[] = [];
	let next = 0;
	const worker = async (): Promise<void> => {
		while (next < jobs.length) {
			signal.throwIfAborted();
			const job = jobs[next++]!;
			try {
				await send(job);
				outcomes.push({ id: job.id, ok: true });
			} catch (err) {
				outcomes.push({ id: job.id, ok: false, error: Error.isError(err) ? err.message : String(err) });
			}
		}
	};
	await Promise.all(Array.from({ length: workers }, worker));
	return outcomes;
}
