import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { createApp } from "./app.ts";
import { log } from "./log.ts";

/** Collects what is logged instead of printing it. */
function logged(t: TestContext): string[] {
	const lines: string[] = [];
	t.mock.method(console, "log", (line: string) => {
		lines.push(line);
	});
	return lines;
}

async function settle(): Promise<void> {
	for (let i = 0; i < 50; i++) await turn();
}

/** A shop in which every step waits until the test calls finish. The shelf logs too, like a package would. */
function slowShop() {
	const waiting = new Map<string, () => void>();
	const printer = { busy: 0, most: 0 };
	const wait = (step: string) => new Promise<void>((resolve) => waiting.set(step, resolve));
	const app = createApp({
		async take(tool) {
			await wait(`take ${tool}`);
			log(`${tool}: off the shelf`);
		},
		async print(tool) {
			printer.most = Math.max(printer.most, ++printer.busy);
			await wait(`print ${tool}`);
			printer.busy--;
			if (tool === "ladder") throw new Error("out of paper");
		},
	});
	return {
		printer,
		lend: async (tool: string, id?: string) =>
			app.request(`/loans/${tool}`, { method: "POST", headers: id === undefined ? {} : { "x-request-id": id } }),
		async finish(step: string) {
			await settle();
			const done = waiting.get(step);
			assert.ok(done !== undefined, `the shop was never asked to ${step}`);
			done();
			await settle();
		},
	};
}

test("the lines of one request carry its id", async (t) => {
	const lines = logged(t);
	const { lend, finish } = slowShop();
	const answer = lend("drill", "req-ann");
	await finish("take drill");
	assert.equal((await answer).status, 201);
	await finish("print drill");
	assert.deepEqual(lines, [
		"req-ann drill: asked for",
		"req-ann drill: off the shelf",
		"req-ann drill: lent",
		"req-ann drill: label printed",
	]);
});

test("two requests at the same time keep their ids apart", async (t) => {
	const lines = logged(t);
	const { lend, finish } = slowShop();
	const answers = [lend("drill", "req-ann"), lend("saw", "req-bob")];
	await finish("take drill");
	await finish("take saw");
	await Promise.all(answers);
	assert.deepEqual(
		lines.filter((line) => !line.includes("label")),
		[
			"req-ann drill: asked for",
			"req-bob saw: asked for",
			"req-ann drill: off the shelf",
			"req-ann drill: lent",
			"req-bob saw: off the shelf",
			"req-bob saw: lent",
		],
		"req-ann asked for the drill and req-bob for the saw",
	);
});

test("a label carries the id of the request that queued it", async (t) => {
	const lines = logged(t);
	const { lend, finish } = slowShop();
	const answers = [lend("drill", "req-ann"), lend("saw", "req-bob"), lend("ladder", "req-cem")];
	for (const tool of ["drill", "saw", "ladder"]) await finish(`take ${tool}`);
	await Promise.all(answers);
	// All three are answered, and the printer is still busy with the first label.
	for (const tool of ["drill", "saw", "ladder"]) await finish(`print ${tool}`);
	assert.deepEqual(
		lines.filter((line) => line.includes("label")),
		["req-ann drill: label printed", "req-bob saw: label printed", "req-cem ladder: no label, Error: out of paper"],
		"req-ann queued the label for the drill, req-bob the one for the saw, and req-cem the one for the ladder",
	);
});

test("labels are printed one at a time", async (t) => {
	const lines = logged(t);
	const { printer, lend, finish } = slowShop();
	const answers = [lend("drill", "req-ann"), lend("saw", "req-bob")];
	for (const tool of ["drill", "saw"]) await finish(`take ${tool}`);
	await Promise.all(answers);
	for (const tool of ["drill", "saw"]) await finish(`print ${tool}`);
	assert.equal(printer.most, 1, `there is one printer, and it got ${printer.most} labels at the same time`);

	const later = lend("rake", "req-dan"); // the queue has been empty for a while
	await finish("take rake");
	await later;
	await finish("print rake");
	assert.equal(lines.at(-1), "req-dan rake: label printed");
});

test("a line outside a request starts with -", async (t) => {
	const lines = logged(t);
	log("server started");
	const { lend, finish } = slowShop();
	const answer = lend("drill", "req-ann");
	log("while a request waits");
	await finish("take drill");
	await answer;
	await finish("print drill");
	log("after the request");
	assert.deepEqual(
		lines.filter((line) => !line.includes("drill")),
		["- server started", "- while a request waits", "- after the request"],
	);
});

test("a request without an id gets its own", async (t) => {
	const lines = logged(t);
	const { lend, finish } = slowShop();
	const answers = [lend("drill"), lend("saw")];
	await finish("take drill");
	await finish("take saw");
	await Promise.all(answers);
	const idsOf = (tool: string) => new Set(lines.filter((l) => l.includes(`${tool}:`)).map((l) => l.split(" ")[0]));
	const [drill, saw] = [[...idsOf("drill")], [...idsOf("saw")]];
	assert.equal(drill.length, 1, `the lines of one request carry ${drill.length} ids: ${drill.join(", ")}`);
	assert.equal(saw.length, 1, `the lines of one request carry ${saw.length} ids: ${saw.join(", ")}`);
	assert.ok(!["-", "", "undefined"].includes(drill[0] ?? ""), `a request without x-request-id was logged as "${drill[0]}"`);
	assert.notEqual(drill[0], saw[0], "two requests got the same id");
});
