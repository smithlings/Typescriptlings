import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { serve, within } from "../../_kit/deploy.ts";
import { createService, type Service } from "./service.ts";

const DOWN = async (): Promise<string> => {
	await turn();
	throw new Error("the weather station is down");
};
/** Does not wait, and still lets everything else have its turn. */
const noPause = async (): Promise<void> => void (await turn());

interface Copy extends Service {
	/** Asks for /livez, /readyz and /report, and returns what came back. */
	look(): Promise<{ livez: number; readyz: number; report: string }>;
}

/** A copy of the service that skiers can reach. What load does can be changed at any time. */
async function open(t: TestContext, station: { load: () => Promise<string> }, pause = noPause): Promise<Copy> {
	const service = createService(() => station.load(), pause);
	const url = await serve(t, (req, res) => service.handle(req, res));
	const get = (path: string): Promise<Response> => within(fetch(url + path), `${path} did not answer`);
	return {
		handle: service.handle,
		start: () => within(service.start(), "start() did not resolve"),
		refresh: () => within(service.refresh(), "refresh() did not resolve"),
		stop: () => service.stop(),
		async look() {
			const [livez, readyz, report] = await Promise.all([get("/livez"), get("/readyz"), get("/report")]);
			return { livez: livez.status, readyz: readyz.status, report: report.status === 200 ? await report.text() : String(report.status) };
		},
	};
}

const STARTING = { livez: 200, readyz: 503, report: "503" };

test("while the first report is on its way, the service is alive and not ready", async (t) => {
	const { promise, resolve } = Promise.withResolvers<string>();
	const service = await open(t, { load: () => promise });
	assert.deepEqual(await service.look(), STARTING, "before start()");
	const started = service.start();
	assert.deepEqual(await service.look(), STARTING, "while load() takes its time");
	resolve("40 cm");
	await started;
	assert.deepEqual(await service.look(), { livez: 200, readyz: 200, report: "40 cm" });
});

test("a start goes on until the weather station answers", async (t) => {
	const calls: string[] = [];
	const station = {
		load: async () => {
			calls.push("load");
			if (calls.length < 6) throw new Error("the weather station is down");
			return "12 cm";
		},
	};
	const service = await open(t, station, async () => void calls.push("pause"));
	await service.start();
	assert.deepEqual(calls, ["load", "pause", "load", "pause", "load", "pause", "load"]);
	assert.deepEqual(await service.look(), { livez: 200, readyz: 200, report: "12 cm" });
});

test("a weather station that is down later changes nothing", async (t) => {
	const station = { load: async () => "40 cm" };
	const service = await open(t, station);
	await service.start();
	station.load = DOWN;
	await service.refresh();
	assert.deepEqual(await service.look(), { livez: 200, readyz: 200, report: "40 cm" }, "after a refresh that failed");
	station.load = async () => "55 cm";
	assert.equal((await service.look()).report, "40 cm", "nobody has called refresh() yet");
	await service.refresh();
	assert.deepEqual(await service.look(), { livez: 200, readyz: 200, report: "55 cm" });
});

test("while a new report is on its way, the service stays ready", async (t) => {
	const station = { load: async () => "40 cm" };
	const service = await open(t, station);
	await service.start();
	const { promise, resolve } = Promise.withResolvers<string>();
	station.load = () => promise;
	const refreshed = service.refresh();
	assert.deepEqual(await service.look(), { livez: 200, readyz: 200, report: "40 cm" }, "while load() takes its time");
	resolve("55 cm");
	await refreshed;
	assert.equal((await service.look()).report, "55 cm");
});

test("the platform asks often, and the weather station does not notice", async (t) => {
	let calls = 0;
	const service = await open(t, { load: async () => `${++calls} cm` });
	await service.start();
	for (let i = 0; i < 3; i++) await service.look();
	assert.equal(calls, 1, "calls of load");
});

test("a service that stops is not ready, and still answers", async (t) => {
	const service = await open(t, { load: async () => "40 cm" });
	await service.start();
	service.stop();
	assert.deepEqual(await service.look(), { livez: 200, readyz: 503, report: "40 cm" });
	await service.refresh();
	assert.equal((await service.look()).readyz, 503, "/readyz after a refresh while it stops");
});

test("a first report that comes after stop() does not make the service ready", async (t) => {
	const { promise, resolve } = Promise.withResolvers<string>();
	const service = await open(t, { load: () => promise });
	const started = service.start();
	service.stop();
	resolve("40 cm");
	await started;
	const { livez, readyz } = await service.look();
	assert.deepEqual({ livez, readyz }, { livez: 200, readyz: 503 });
});

test("a start after stop() asks nobody", async (t) => {
	let calls = 0;
	const service = await open(t, { load: async () => `${++calls} cm` });
	service.stop();
	await service.start();
	assert.equal(calls, 0, "calls of load");
});

test("a start ends when the service stops", async (t) => {
	let calls = 0;
	const service: Copy = await open(
		t,
		{
			load: async () => {
				// Without this end, a loop that never stops would hold up the test too.
				if (++calls > 50) return "too late";
				throw new Error("the weather station is down");
			},
		},
		async () => {
			if (calls === 2) service.stop();
		},
	);
	await service.start();
	assert.equal(calls, 2, "calls of load, with stop() in the pause after the second one");
	assert.deepEqual(await service.look(), STARTING);
});
