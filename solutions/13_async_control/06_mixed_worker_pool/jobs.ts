// Process a queue of email jobs with a few workers. A failing job is recorded
// and the rest carry on; an abort stops the workers from taking new jobs.
// Uses ideas from this chapter, 12_promises and 10_errors.
//
//	type Outcome = { id: string; ok: true } | { id: string; ok: false; error: string };
//
// Done when: `runJobs` runs at most workers `Job`s at once, returns one
// outcome per job (a failed one with its error message), and once the signal
// aborts takes no new job and rejects with the abort reason.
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
	signal.throwIfAborted();
	return outcomes;
}
