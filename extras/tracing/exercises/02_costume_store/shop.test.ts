import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { trace } from "@opentelemetry/api";
import type { ReadableSpan } from "@opentelemetry/sdk-trace";
import { type Recorded, record, serve, within } from "../../_kit/tracing.ts";
import { askStore } from "./shop.ts";
import { createStore, type Shelf } from "./store.ts";

const LATE = "askStore was not ready after 10 seconds";

/** On the shelf are as many costumes as their name has letters. */
const quick: Shelf = { unlock: async () => {}, count: async (costume) => costume.length };

const open = (t: TestContext, shelf: Shelf = quick): Promise<string> => {
	const store = createStore(shelf);
	return serve(t, (req, res) => void store(req, res));
};

/** The spans as an outline: each name with the costume, and below it what names it as its parent. Those of a level stand in order. */
function outline(spans: ReadableSpan[]): string[] {
	const below = (parent: string | undefined, indent: string): string[] =>
		spans
			.filter(
				(s) =>
					(spans.some((p) => p.spanContext().spanId === s.parentSpanContext?.spanId) ? s.parentSpanContext?.spanId : undefined) === parent,
			)
			.map((s) => ({ s, line: `${indent}${[s.name, s.attributes["costume.id"]].filter((part) => part !== undefined).join(" ")}` }))
			.sort((a, b) => (a.line < b.line ? -1 : 1))
			.flatMap(({ s, line }) => [line, ...below(s.spanContext().spanId, `${indent}  `)]);
	return below(undefined, "");
}

const question = (costume: string): string[] => [`  shop.ask ${costume}`, "    store.answer", "      store.shelf"];

/** The store ends its spans after it has answered, so they can come a moment later. */
async function all(spans: Recorded, count: number): Promise<ReadableSpan[]> {
	for (const end = Date.now() + 5000; spans.ended().length < count && Date.now() < end; ) await new Promise((r) => setTimeout(r, 5));
	return spans.ended();
}

const traces = (spans: ReadableSpan[]): number => new Set(spans.map((s) => s.spanContext().traceId)).size;

test("one question is one trace across both services", async (t) => {
	const store = await open(t);
	const spans = record();
	assert.deepEqual(await within(askStore(store, ["king"]), LATE), [4]);
	const ended = await all(spans, 4);
	assert.deepEqual(outline(ended), ["shop.order", ...question("king")]);
	assert.equal(traces(ended), 1, "traces for one order");
});

test("three questions at the same time each have their own answer in the store", async (t) => {
	const store = await open(t);
	const spans = record();
	assert.deepEqual(await within(askStore(store, ["witch", "bear", "a ghost"]), LATE), [5, 4, 7]);
	const ended = await all(spans, 10);
	assert.deepEqual(outline(ended), ["shop.order", ...question("a ghost"), ...question("bear"), ...question("witch")]);
	assert.equal(traces(ended), 1, "traces for one order");
});

test("many orders at the same time do not mix", async (t) => {
	const store = await open(t);
	const spans = record();
	const orders = Array.from({ length: 8 }, (_, i) => askStore(store, [`king ${i}`, `queen ${i}`]));
	await within(Promise.all(orders), LATE);
	const ended = await all(spans, 8 * 7);
	const byTrace = Map.groupBy(ended, (s) => s.spanContext().traceId);
	assert.equal(byTrace.size, 8, "traces for 8 orders");
	const outlines = [...byTrace.values()].map(outline).sort((a, b) => (a[1]! < b[1]! ? -1 : 1));
	assert.deepEqual(
		outlines,
		orders.map((_, i) => ["shop.order", ...question(`king ${i}`), ...question(`queen ${i}`)]),
	);
});

test("an order belongs to the span that is active in the caller", async (t) => {
	const store = await open(t);
	const spans = record();
	await trace.getTracer("test").startActiveSpan("evening.plan", async (plan) => {
		await within(askStore(store, ["king"]), LATE);
		await within(askStore(store, ["bear"]), LATE);
		plan.end();
	});
	const inPlan = (costume: string): string[] => ["shop.order", ...question(costume)].map((line) => `  ${line}`);
	// The two orders have the same name, so they stand in the order in which they ended.
	assert.deepEqual(outline(await all(spans, 9)), ["evening.plan", ...inPlan("king"), ...inPlan("bear")]);
});

// The first request waits for the key until the second one is there, for two seconds at most.
test("the store waits for the key while another request comes in", async (t) => {
	const { promise: second, resolve: secondIsThere } = Promise.withResolvers<void>();
	let requests = 0;
	const store = await open(t, {
		...quick,
		async unlock() {
			if (++requests > 1) secondIsThere();
			else await Promise.race([second, new Promise((resolve) => setTimeout(resolve, 2000))]);
		},
	});
	const spans = record();
	const ids = ["1111111111111111", "2222222222222222"];
	const ask = (id: string): Promise<Response> => fetch(`${store}/costumes/king`, { headers: { traceparent: `00-${id}${id}-${id}-01` } });
	await within(Promise.all(ids.map(ask)), "the store did not answer both requests");
	const ended = await all(spans, 4);
	for (const id of ids) {
		const own = ended.filter((s) => s.spanContext().traceId === id + id);
		assert.deepEqual(outline(own), ["store.answer", "  store.shelf"], `the spans in the trace that the request ${id} came with`);
		assert.equal(own.find((s) => s.name === "store.answer")?.parentSpanContext?.spanId, id, "the parent that the header names");
	}
});

test("the time at the shelf begins when the shelf is unlocked", async (t) => {
	const spans = record();
	let before: string[] = [];
	const store = await open(t, {
		...quick,
		async unlock() {
			await new Promise((resolve) => setImmediate(resolve));
			before = [...spans.started()];
		},
	});
	assert.equal(await (await fetch(`${store}/costumes/king`)).text(), "4");
	assert.deepEqual(before, ["store.answer"], "the spans that had started while the store was still waiting for the key");
	assert.deepEqual(outline(await all(spans, 2)), ["store.answer", "  store.shelf"]);
});

test("a request without a header that can be read starts a new trace", async (t) => {
	const store = await open(t);
	for (const headers of [{}, { traceparent: "who knows" }, { traceparent: `00-${"0".repeat(32)}-${"0".repeat(16)}-01` }]) {
		const spans = record();
		const res = await fetch(`${store}/costumes/bear`, { headers });
		assert.deepEqual([res.status, await res.text()], [200, "4"]);
		const ended = await all(spans, 2);
		assert.deepEqual(outline(ended), ["store.answer", "  store.shelf"]);
		assert.equal(ended.find((s) => s.name === "store.answer")?.parentSpanContext, undefined, `the parent, with ${JSON.stringify(headers)}`);
	}
});

test("when the shelf cannot be reached, the order fails and every span still ends", async (t) => {
	const store = await open(t, {
		...quick,
		async count() {
			throw new Error("the shelf has fallen over");
		},
	});
	const spans = record();
	await assert.rejects(within(askStore(store, ["king"]), LATE), /the store answered 500 for king/);
	assert.deepEqual(outline(await all(spans, 4)), ["shop.order", ...question("king")]);
});
