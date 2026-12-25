import assert from "node:assert/strict";
import { test } from "node:test";
import { invoiceNext, type Job } from "./code.ts";

const job: Job = { id: "j1", customer: "Lenz", cents: 4200 };
const render = (j: Job): Uint8Array => new TextEncoder().encode(`${j.customer} ${j.cents}`);

test("a restart before done leaves one invoice, and the next run finishes the job", async () => {
	const files = new Map<string, string>();
	const waiting = [job];
	let running = true;
	const queue = {
		next: async () => waiting[0]!,
		done: async () => {
			if (!running) throw new Error("restarted");
			waiting.shift();
		},
	};
	const write = async (path: string, data: Uint8Array): Promise<void> => {
		files.set(path, new TextDecoder().decode(data));
	};
	running = false;
	await assert.rejects(invoiceNext(queue, render, write), /restarted/);
	assert.equal(waiting.length, 1);
	running = true;
	await invoiceNext(queue, render, write);
	assert.deepEqual([...files], [["invoices/j1.pdf", "Lenz 4200"]]);
	assert.equal(waiting.length, 0);
});
