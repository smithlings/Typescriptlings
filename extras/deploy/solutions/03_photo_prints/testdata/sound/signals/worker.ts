// Sound: a signal for the end of the time, and one function that settles each job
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

import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";

export async function work(lab: Lab, stopping: AbortSignal, graceMs: number): Promise<void> {
	const [late, finished] = [new AbortController(), new AbortController()];
	const limit = (async () => {
		if (!stopping.aborted) await once(stopping, "abort", { signal: finished.signal });
		await sleep(graceMs, undefined, { signal: finished.signal });
		late.abort();
	})().catch(() => {});

	const settle = async (job: Job): Promise<void> => {
		let printed = false;
		if (!stopping.aborted) {
			const print = lab.print(job, late.signal).then(() => {
				printed ||= !late.signal.aborted;
			});
			await Promise.race([print, limit]).catch(() => {});
		}
		await (printed ? lab.done(job) : lab.giveBack(job));
	};

	try {
		while (!stopping.aborted) {
			const job = await Promise.race([lab.take(late.signal).catch(() => undefined), limit]);
			if (job) await settle(job);
		}
	} finally {
		finished.abort();
	}
}
