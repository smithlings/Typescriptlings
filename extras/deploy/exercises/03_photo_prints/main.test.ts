import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { noSignals, run, serve, within } from "../../_kit/deploy.ts";

// The program itself, with the signal that a platform sends.
// Skipped on windows: no program can get SIGTERM there. The tests of work() run all the same.

const LONG = 20_000;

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
