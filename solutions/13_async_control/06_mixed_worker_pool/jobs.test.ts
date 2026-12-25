import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { type Job, runJobs } from "./jobs.ts";

const jobs: Job[] = Array.from({ length: 20 }, (_, i) => ({ id: `job${i}`, to: `user${i}@example.com` }));

test("a failing job is recorded and the others still run", async () => {
	const send = async (job: Job): Promise<void> => {
		await setImmediate();
		if (job.id === "job3") throw new Error("mailbox full");
	};
	const outcomes = await runJobs(jobs, send, { workers: 3, signal: new AbortController().signal });
	assert.equal(outcomes.length, 20, "one failed job stopped the run");
	assert.deepEqual(
		outcomes.find((o) => o.id === "job3"),
		{ id: "job3", ok: false, error: "mailbox full" },
	);
});

test("no more than the given number of jobs run at once", async () => {
	let running = 0;
	let peak = 0;
	const send = async (): Promise<void> => {
		running++;
		peak = Math.max(peak, running);
		await setImmediate();
		running--;
	};
	await runJobs(jobs, send, { workers: 3, signal: new AbortController().signal });
	assert.equal(peak, 3);
});

test("an abort stops workers taking new jobs", async () => {
	const controller = new AbortController();
	let sent = 0;
	const send = async (): Promise<void> => {
		sent++;
		if (sent === 2) controller.abort(new Error("shutting down"));
		await setImmediate();
	};
	await assert.rejects(runJobs(jobs, send, { workers: 1, signal: controller.signal }), /shutting down/);
	assert.equal(sent, 2, "jobs kept being taken after the abort");
});

test("an abort while the last job is being sent still rejects", async () => {
	const controller = new AbortController();
	const send = async (job: Job): Promise<void> => {
		if (job.id === "job1") controller.abort(new Error("shutting down"));
	};
	await assert.rejects(
		runJobs(jobs.slice(0, 2), send, { workers: 1, signal: controller.signal }),
		/shutting down/,
		"the signal aborted during job1, the last of 2 jobs, and the run still resolved as if nothing had happened",
	);
});
