// Wrong: checks the signal only before taking a job, so an abort during the last one is lost
// Caught by: an abort while the last job is being sent still rejects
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
