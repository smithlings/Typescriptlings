import assert from "node:assert/strict";
import { Writable } from "node:stream";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { exportReadings, type Reading } from "./export_readings.ts";

const BUFFER = 1024;
const reading = (i: number): Reading => ({ meter: `m-${1000 + i}`, kwh: i % 7 });
const line = (i: number): string => `${JSON.stringify(reading(i))}\n`;
const TOTAL = 20_000;

/** A database cursor over total readings that notes how many were read. */
function cursor(total: number, failAt = Number.POSITIVE_INFINITY) {
	const state = { read: 0, closed: false };
	async function* rows(): AsyncGenerator<Reading> {
		try {
			for (let i = 0; i < total; i++) {
				if (i === failAt) throw new Error("the database closed the connection");
				state.read++;
				yield reading(i);
			}
		} finally {
			state.closed = true;
		}
	}
	return { state, rows: rows() };
}

/** A client that takes one chunk each time take is called. */
function client() {
	const state = { text: "" };
	let taken: (() => void) | undefined;
	const out = new Writable({
		highWaterMark: BUFFER,
		decodeStrings: false,
		write(chunk: string, _encoding, done) {
			taken = () => {
				state.text += chunk;
				done();
			};
		},
	});
	out.on("error", () => {}); // the export has to report it, not the process
	const take = (): void => {
		const next = taken;
		taken = undefined;
		next?.();
	};
	return { state, out, take };
}

/** Starts an export and notes how it ends. */
function start(rows: AsyncIterable<Reading>, out: Writable): { end: string } {
	const state = { end: "still running" };
	exportReadings(rows, out).then(
		() => {
			state.end = "resolved";
		},
		(err: unknown) => {
			state.end = String(err);
		},
	);
	return state;
}

/** Lets everything run that can run without the client taking more. */
async function settle(): Promise<void> {
	for (let i = 0; i < 100; i++) await turn();
}

test("every reading arrives as a line, in order", async () => {
	const { rows } = cursor(200);
	const { state, out, take } = client();
	const run = start(rows, out);
	for (let i = 0; i < 2000 && run.end === "still running"; i++) {
		take();
		await turn();
	}
	assert.equal(run.end, "resolved", "the client took everything it was offered");
	assert.ok(out.writableFinished, "the client is still waiting for the end of the export");
	const got = state.text.split("\n");
	assert.equal(got.length, 201, `200 lines were expected, and ${got.length - 1} arrived`);
	for (let i = 0; i < 200; i++) assert.equal(`${got[i]}\n`, line(i), `line ${i + 1} is wrong`);
});

test("readings stay in the database while the client is busy", async () => {
	const { state: source, rows } = cursor(TOTAL);
	const { state, out, take } = client();
	start(rows, out);
	for (const lines of [0, 1, 30]) {
		for (let i = 0; i < 1000 && state.text.split("\n").length <= lines; i++) {
			take();
			await turn();
		}
		await settle();
		const waiting = source.read - (state.text.split("\n").length - 1);
		const kilobytes = Math.round((waiting * line(0).length) / 1024);
		assert.ok(kilobytes <= 128, `${waiting} of ${TOTAL} readings, ${kilobytes} KB, wait in memory for a client that takes nothing`);
	}
	out.destroy();
	await settle();
});

test("the export is not finished before the client has everything", async () => {
	const { rows } = cursor(3);
	const { out, take } = client();
	const run = start(rows, out);
	await settle();
	assert.equal(run.end, "still running", "the client has taken nothing yet, and the export says it is done");
	for (let i = 0; i < 10; i++) {
		take();
		await turn();
	}
	assert.equal(run.end, "resolved");
});

for (const [how, error] of [
	["goes away", undefined],
	["loses its connection", new Error("read ECONNRESET")],
] as const) {
	test(`the export stops when the client ${how}`, async () => {
		const { state: source, rows } = cursor(TOTAL);
		const { out, take } = client();
		const run = start(rows, out);
		await settle();
		take();
		await settle();
		out.destroy(error);
		await settle();
		assert.notEqual(run.end, "still running", "the client is gone, and the export waits for it forever");
		assert.notEqual(run.end, "resolved", "the client is gone, and the export says that everything went well");
		assert.ok(source.read < TOTAL, "all the readings were read, although nobody takes them any more");
		assert.ok(source.closed, "the database cursor is still open");
	});
}

test("a client that leaves after the last write is not taken for one that has everything", async () => {
	const { rows } = cursor(1);
	const { out } = client();
	const run = start(rows, out);
	await settle();
	out.destroy();
	await settle();
	assert.notEqual(
		run.end,
		"still running",
		"the only reading was written, the client left without taking it, and the export waits forever",
	);
	assert.notEqual(
		run.end,
		"resolved",
		"the only reading was written, the client left without taking it, and the export says that everything went well",
	);
});

test("a failing database is reported, and the client does not get a normal end", async () => {
	const { rows } = cursor(10, 5);
	const { out, take } = client();
	const run = start(rows, out);
	for (let i = 0; i < 50; i++) {
		take();
		await turn();
	}
	assert.match(run.end, /the database closed the connection/);
	assert.ok(!out.writableFinished, "the client got 5 readings and a normal end, and takes them for the whole export");
	assert.ok(out.destroyed, "out is still open, and the client waits for the rest forever");
});
