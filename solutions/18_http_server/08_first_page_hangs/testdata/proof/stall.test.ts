import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { Worker } from "node:worker_threads";

const HELD_MS = 300;

test("while one handler calculates, /health waits, and the server's own clock does not see it", async () => {
	const gate = new SharedArrayBuffer(4);
	const worker = new Worker(new URL("./server.ts", import.meta.url), { workerData: gate });
	try {
		const [{ port }] = (await once(worker, "message")) as [{ port: number }];
		const get = async (path: string): Promise<number> => {
			const start = performance.now();
			await (await fetch(`http://127.0.0.1:${port}${path}`)).text();
			return performance.now() - start;
		};
		const entered = once(worker, "message");
		const calendar = get("/calendar.ics");
		await entered;

		const own = Promise.withResolvers<number>();
		worker.on("message", (m: { url?: string; ownMs?: number }) => {
			if (m.url === "/health") own.resolve(m.ownMs!);
		});
		let answered = false;
		const health = get("/health").finally(() => {
			answered = true;
		});
		await sleep(HELD_MS);
		assert.equal(answered, false, "/health was answered while the other handler held the thread");

		const view = new Int32Array(gate);
		Atomics.store(view, 0, 1);
		Atomics.notify(view, 0);
		await calendar;
		const outside = await health;
		assert.ok(outside >= HELD_MS - 5, `seen from outside /health took ${outside} ms`);
		assert.ok((await own.promise) < outside / 2, "the server's own clock starts after the wait");
	} finally {
		await worker.terminate();
	}
});
