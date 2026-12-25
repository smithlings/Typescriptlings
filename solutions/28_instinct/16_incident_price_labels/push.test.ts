import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import type { Shop } from "./controller.ts";
import { pushPrices, type Report } from "./push.ts";

const PRICES = { "4001": 129, "4002": 250 };
const shop = (name: string): Shop => ({ name, url: `https://${name}.shops.example/labels` });

type Behaviour = "ok" | "late" | "broken" | "off" | "never";

/** Shops that behave as told. It notes what each got, and whose request is still open. */
function shops(behaviours: Record<string, Behaviour>) {
	const got: Record<string, string> = {};
	const open = new Set<string>();
	const request: typeof fetch = async (input, init) => {
		const req = new Request(input, init);
		const name = new URL(req.url).hostname.split(".")[0] ?? "";
		got[name] = `${req.method} ${await req.text()}`;
		req.signal.throwIfAborted();
		open.add(name);
		try {
			switch (behaviours[name]) {
				case "off":
					throw new TypeError("fetch failed");
				case "broken":
					return new Response("no labels found", { status: 503 });
				case "late":
					for (let i = 0; i < 20; i++) await turn();
					req.signal.throwIfAborted();
					break;
				case "never":
					await new Promise((_, reject) => {
						const stop = (): void => reject(req.signal.reason);
						if (req.signal.aborted) stop();
						req.signal.addEventListener("abort", stop);
					});
			}
			return new Response("ok");
		} finally {
			open.delete(name);
		}
	};
	return { got, open, request, all: Object.keys(behaviours).map(shop) };
}

async function settle(): Promise<void> {
	for (let i = 0; i < 100; i++) await turn();
}

/** One line for each list of a report, sorted, because the order is free. */
const summary = (report: Report | undefined) =>
	report === undefined
		? "pushPrices has not resolved"
		: { updated: report.updated.toSorted(), failed: report.failed.map((f) => f.shop).toSorted() };

test("every shop gets the prices", async () => {
	const { got, request, all } = shops({ leith: "ok", troon: "late" });
	const report = await pushPrices(PRICES, all, { signal: new AbortController().signal, request });
	assert.deepEqual(summary(report), { updated: ["leith", "troon"], failed: [] });
	assert.deepEqual(got, { leith: `PUT ${JSON.stringify(PRICES)}`, troon: `PUT ${JSON.stringify(PRICES)}` });
});

test("every shop is in the report, also when several fail", async () => {
	const { request, all } = shops({ leith: "ok", troon: "late", oban: "broken", ayr: "off" });
	const report = await pushPrices(PRICES, all, { signal: new AbortController().signal, request });
	assert.deepEqual(
		summary(report),
		{ updated: ["leith", "troon"], failed: ["ayr", "oban"] },
		"oban answered 503, ayr is switched off, troon answers late",
	);
	const reasons = Object.fromEntries(report.failed.map((f) => [f.shop, f.reason]));
	assert.match(reasons.oban ?? "", /503/);
	assert.match(reasons.ayr ?? "", /fetch failed/);
});

test("a shop that does not answer holds up no other", async () => {
	const { got, request, all } = shops({ oban: "never", ayr: "never", leith: "ok" });
	const evening = new AbortController();
	const running = pushPrices(PRICES, all, { signal: evening.signal, request });
	running.catch(() => undefined);
	await settle();
	const asked = Object.keys(got).toSorted();
	evening.abort(new Error("the evening is over"));
	assert.deepEqual(asked, ["ayr", "leith", "oban"], "oban and ayr do not answer, and only these shops were sent the prices");
});

test("the push ends when the evening is over", async () => {
	const { request, all } = shops({ leith: "ok", oban: "never" });
	const evening = new AbortController();
	let report: Report | undefined;
	const running = pushPrices(PRICES, all, { signal: evening.signal, request }).then((r) => {
		report = r;
	});
	running.catch(() => undefined);
	await settle();
	assert.equal(report, undefined, "oban has not answered, and there is still time, so it is too early for a report");
	evening.abort(new Error("the evening is over"));
	await settle();
	assert.deepEqual(summary(report), { updated: ["leith"], failed: ["oban"] }, "the signal aborted while oban had not answered");
});

test("an evening that is over before the push starts", async () => {
	const { open, request, all } = shops({ leith: "ok", oban: "never" });
	let report: Report | undefined;
	const running = pushPrices(PRICES, all, { signal: AbortSignal.abort(new Error("the evening is over")), request }).then((r) => {
		report = r;
	});
	running.catch(() => undefined);
	await settle();
	assert.deepEqual(summary(report), { updated: [], failed: ["leith", "oban"] }, "the signal had aborted before the push started");
	assert.deepEqual([...open], []);
});

test("no request is open after the push", async () => {
	const { open, request, all } = shops({ leith: "ok", oban: "never", ayr: "off", troon: "never" });
	const evening = new AbortController();
	const running = pushPrices(PRICES, all, { signal: evening.signal, request });
	running.catch(() => undefined);
	await settle();
	evening.abort(new Error("the evening is over"));
	await settle();
	assert.deepEqual([...open], [], "the evening is over, and the requests to these shops are still open");
});
