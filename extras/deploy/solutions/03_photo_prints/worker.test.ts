import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { noSignals, run, serve, within } from "../../_kit/deploy.ts";
import { type Job, type Lab, work } from "./worker.ts";

const LONG = 20_000;
const NEVER = new Promise<never>(() => {});
const LATE = "work() had to stop, and was not over 10 seconds later";

/** Lets everything run that is ready to run. */
const settle = async (): Promise<void> => {
	for (let i = 0; i < 5; i++) await turn();
};

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** A lab with these jobs that writes down what happens to them. When they are gone, take() waits for ever. */
function labWith(ids: string[], parts: Partial<Lab> = {}): { lab: Lab; log: string[]; printing: Promise<AbortSignal> } {
	const log: string[] = [];
	const waiting = ids.map((id): Job => ({ id }));
	const { promise: printing, resolve } = Promise.withResolvers<AbortSignal>();
	const lab: Lab = {
		take: async () => waiting.shift() ?? NEVER,
		print: async () => {},
		done: async ({ id }) => void log.push(`done ${id}`),
		giveBack: async ({ id }) => void log.push(`back ${id}`),
		...parts,
	};
	const { print } = lab;
	lab.print = (job, signal) => {
		log.push(`print ${job.id}`);
		resolve(signal);
		return print(job, signal);
	};
	return { lab, log, printing };
}

test("one job after the other is printed and reported", async () => {
	const stop = new AbortController();
	const jobs = [{ id: "cat" }, undefined, { id: "boat" }, { id: "sea" }];
	const { lab, log } = labWith([], {
		async take() {
			if (jobs.length > 0) return jobs.shift();
			stop.abort();
			return undefined;
		},
	});
	await within(work(lab, stop.signal, LONG), LATE);
	assert.deepEqual(log, ["print cat", "done cat", "print boat", "done boat", "print sea", "done sea"]);
});

test("a print that fails is given back, and the work goes on", async () => {
	const stop = new AbortController();
	const { lab, log } = labWith(["torn", "cat"], {
		async print({ id }) {
			if (id === "torn") throw new Error("the picture is broken");
			stop.abort();
		},
	});
	await within(work(lab, stop.signal, LONG), LATE);
	assert.deepEqual(log, ["print torn", "back torn", "print cat", "done cat"]);
});

test("a print that runs when the signal comes may finish", async () => {
	const stop = new AbortController();
	const { promise, resolve: finish } = Promise.withResolvers<void>();
	const { lab, log, printing } = labWith(["cat", "boat"], { print: () => promise });
	const over = work(lab, stop.signal, LONG);
	const signal = await within(printing, "work() has not begun to print");
	stop.abort();
	await settle();
	assert.equal(signal.aborted, false, "the signal of the print, long before the time is up");
	assert.deepEqual(log, ["print cat"], "the print still runs");
	finish();
	await within(over, LATE);
	assert.deepEqual(log, ["print cat", "done cat"]);
});

test("a job that comes after the signal is given back", async () => {
	const stop = new AbortController();
	const { promise: taken, resolve: bring } = Promise.withResolvers<Job>();
	const { promise: asked, resolve: isAsked } = Promise.withResolvers<void>();
	const { lab, log } = labWith([], {
		take() {
			isAsked();
			return taken;
		},
	});
	const over = work(lab, stop.signal, LONG);
	await within(asked, "work() has not asked for a job");
	stop.abort();
	bring({ id: "cat" });
	await within(over, LATE);
	assert.deepEqual(log, ["back cat"]);
});

// The lab hands out a job after the signal, and takes the question back as soon as nobody listens.
test("take is not aborted before the time is up", async () => {
	const stop = new AbortController();
	const { promise: asked, resolve: isAsked } = Promise.withResolvers<(job: Job) => void>();
	const { lab, log } = labWith([], {
		take(signal) {
			return new Promise((resolve) => {
				if (signal.aborted) resolve(undefined);
				signal.addEventListener("abort", () => resolve(undefined));
				isAsked(resolve);
			});
		},
	});
	const over = work(lab, stop.signal, LONG);
	const bring = await within(asked, "work() has not asked for a job");
	stop.abort();
	await settle();
	bring({ id: "cat" });
	await within(over, LATE);
	assert.deepEqual(log, ["back cat"], "the lab handed out a job after the signal, long before the time was up");
});

test("a print that ends after the limit is not reported any more", async () => {
	const stop = new AbortController();
	const { promise, resolve: finish } = Promise.withResolvers<void>();
	const { lab, log, printing } = labWith(["cat"], { print: () => promise });
	const over = work(lab, stop.signal, 50);
	await within(printing, "work() has not begun to print");
	stop.abort();
	await within(over, LATE);
	finish();
	await settle();
	assert.deepEqual(log, ["print cat", "back cat"], "another worker has the job by now");
});

test("work waits for giveBack, also after the limit and for a job that comes late", async () => {
	for (const when of ["after the limit", "for a late job"]) {
		const stop = new AbortController();
		const { promise: answer, resolve: letGo } = Promise.withResolvers<void>();
		const { promise: reporting, resolve: isReporting } = Promise.withResolvers<void>();
		const { promise: late, resolve: bring } = Promise.withResolvers<Job>();
		const { lab, log, printing } = labWith(["cat"], {
			...(when === "for a late job" && { take: () => late }),
			print: () => NEVER,
			giveBack({ id }) {
				log.push(`back ${id}`);
				isReporting();
				return answer;
			},
		});
		let isOver = false;
		const over = work(lab, stop.signal, when === "for a late job" ? LONG : 50).then(() => {
			isOver = true;
		});
		if (when === "after the limit") await within(printing, "work() has not begun to print");
		else await settle();
		stop.abort();
		bring({ id: "cat" });
		await within(reporting, `work() has not called giveBack ${when}`);
		await settle();
		assert.equal(isOver, false, `work() was over before giveBack() had an answer, ${when}`);
		letGo();
		await within(over, LATE);
		assert.equal(log.at(-1), "back cat");
	}
});

test("a print that takes too long is given back, also when it does not listen", async () => {
	const stop = new AbortController();
	const { lab, log, printing } = labWith(["cat"], { print: () => NEVER });
	const over = work(lab, stop.signal, 50);
	const signal = await within(printing, "work() has not begun to print");
	stop.abort();
	await within(over, LATE);
	assert.equal(signal.aborted, true, "the signal of the print, after the time was up");
	assert.deepEqual(log, ["print cat", "back cat"]);
});

test("without a signal, a print may take as long as it needs", async () => {
	const stop = new AbortController();
	const { promise, resolve: finish } = Promise.withResolvers<void>();
	const { lab, log, printing } = labWith(["cat"], { print: () => promise, done: async () => stop.abort() });
	const over = work(lab, stop.signal, 10);
	const signal = await within(printing, "work() has not begun to print");
	await new Promise((resolve) => setTimeout(resolve, 100));
	assert.equal(signal.aborted, false, "the signal of the print. graceMs is over, but it counts only from the moment of stopping");
	assert.deepEqual(log, ["print cat"]);
	finish();
	await within(over, LATE);
	assert.deepEqual(log, ["print cat"], "the job was given back, although it was printed");
});

// Timers of one process fire in the order of their times, also when the computer is slow. So the first timer
// here comes before the limit of a right answer, and the second one after it.
test("the time is up after graceMs, not before and not much later", async () => {
	const stop = new AbortController();
	const { lab, log, printing } = labWith(["cat"], { print: () => NEVER });
	const over = work(lab, stop.signal, 2000);
	const signal = await within(printing, "work() has not begun to print");
	const early = wait(1900);
	stop.abort();
	await settle();
	const late = wait(3000);
	await early;
	assert.deepEqual([signal.aborted, ...log], [false, "print cat"], "100 ms before the time is up");
	await late;
	await settle();
	assert.deepEqual([signal.aborted, ...log], [true, "print cat", "back cat"], "a second after the time was up");
	await within(over, LATE);
});

test("work waits for the report, and a job is not given back as well", async () => {
	for (const report of ["done", "giveBack"] as const) {
		const stop = new AbortController();
		const { promise: answer, resolve: letGo } = Promise.withResolvers<void>();
		const { promise: reporting, resolve: isReporting } = Promise.withResolvers<void>();
		const { lab, log } = labWith(["cat"], {
			async print() {
				if (report === "giveBack") throw new Error("the picture is broken");
			},
			[report]: ({ id }: Job) => {
				log.push(`${report} ${id}`);
				isReporting();
				return answer;
			},
		});
		let isOver = false;
		const over = work(lab, stop.signal, 50).then(() => {
			isOver = true;
		});
		await within(reporting, `work() has not called ${report}`);
		stop.abort();
		await settle();
		await wait(200);
		await settle();
		assert.equal(isOver, false, `work() was over before ${report}() had an answer`);
		letGo();
		await within(over, LATE);
		assert.deepEqual(log, ["print cat", `${report} cat`]);
	}
});

test("a print that listens is given back only once", async () => {
	const stop = new AbortController();
	const { lab, log, printing } = labWith(["cat"], {
		print: (_job, signal) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason))),
	});
	const over = work(lab, stop.signal, 50);
	await within(printing, "work() has not begun to print");
	stop.abort();
	await within(over, LATE);
	await settle();
	assert.deepEqual(log, ["print cat", "back cat"]);
});

test("a queue that does not answer does not hold the worker", async () => {
	const stop = new AbortController();
	const { lab, log } = labWith([]);
	const over = work(lab, stop.signal, 50);
	await turn();
	stop.abort();
	await within(over, LATE);
	assert.deepEqual(log, []);
});

test("a take that ends when it is aborted is no error", async () => {
	const stop = new AbortController();
	const { promise: asked, resolve: isAsked } = Promise.withResolvers<void>();
	const { lab, log } = labWith([], {
		take(signal) {
			isAsked();
			return new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
		},
	});
	const over = work(lab, stop.signal, 50);
	await within(asked, "work() has not asked for a job");
	stop.abort();
	await within(over, LATE);
	assert.deepEqual(log, []);
});

test("a worker that has to stop before it began takes nothing", async () => {
	const { lab, log } = labWith(["cat"]);
	await within(work(lab, AbortSignal.abort(), LONG), LATE);
	assert.deepEqual(log, []);
});

test("the program finishes its print after SIGTERM, and ends at once", { skip: noSignals }, async (t) => {
	const log: string[] = [];
	const { promise: printing, resolve: isPrinting } = Promise.withResolvers<() => void>();
	const url = await serve(t, (req, res) => {
		log.push(req.url ?? "");
		if (req.url === "/take") res.end(JSON.stringify({ id: `p${log.length}` }));
		else if (req.url?.startsWith("/print/")) isPrinting(() => res.end());
		else res.end();
	});
	const worker = run(t, join(import.meta.dirname, "main.ts"), { LAB_URL: url, GRACE_MS: String(LONG) });
	const finishPrint = await within(Promise.race([printing, worker.ended]), "the worker has not begun to print");
	assert.ok(typeof finishPrint === "function", `the worker ended before it printed:\n${worker.err()}`);
	worker.terminate();
	// The print takes a little longer than the signal. If the worker ends meanwhile, there is no need to wait.
	await Promise.race([worker.ended, new Promise((resolve) => setTimeout(resolve, 300))]);
	finishPrint();
	assert.equal(await within(worker.ended, `the print was finished, and the program went on. GRACE_MS is ${LONG}`), 0, worker.err());
	assert.deepEqual(log, ["/take", "/print/p1", "/done/p1"]);
	assert.equal(worker.out(), "the worker has ended\n");
});

test("the program ends when the queue is empty and does not answer", { skip: noSignals }, async (t) => {
	const { promise: asked, resolve: isAsked } = Promise.withResolvers<void>();
	const url = await serve(t, () => isAsked());
	const worker = run(t, join(import.meta.dirname, "main.ts"), { LAB_URL: url, GRACE_MS: "300" });
	await within(Promise.race([asked, worker.ended]), "the worker has not asked for a job");
	worker.terminate();
	assert.equal(await within(worker.ended, "the time was up, and the program still waits for /take"), 0, worker.err());
	assert.equal(worker.out(), "the worker has ended\n");
});
