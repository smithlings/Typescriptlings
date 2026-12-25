import assert from "node:assert/strict";
import { test } from "node:test";
import { SpanStatusCode } from "@opentelemetry/api";
import type { ReadableSpan } from "@opentelemetry/sdk-trace";
import { record, within } from "../../_kit/tracing.ts";
import { type Berth, type Gauge, GaugeError, waterAt } from "./water.ts";

const shows =
	(depth: number): Gauge =>
	async () =>
		depth;
const fails =
	(err: Error): Gauge =>
	async () => {
		throw err;
	};

/** Asks for the water once, and returns the only span of that, with what the caller got. */
async function ask(berth: Berth): Promise<{ span: ReadableSpan; answer: unknown }> {
	const spans = record();
	const answer = await waterAt(berth).catch((err: unknown) => err);
	assert.deepEqual(spans.started(), ["water.depth"], "the spans that one question has started");
	const [span] = spans.ended();
	assert.ok(span, `the span for the ${berth.name} was started and never ended, so nobody will ever see it`);
	assert.equal(span.attributes["berth.name"], berth.name);
	return { span, answer };
}

function assertFine(span: ReadableSpan): void {
	assert.equal(SpanStatusCode[span.status.code], "UNSET", "the status of a span whose work went well");
	assert.equal(span.attributes["error.type"], undefined, "the error.type of a span whose work went well");
	assert.deepEqual(
		span.events.map((e) => e.name),
		[],
		"the events of a span whose work went well",
	);
}

test("a gauge that works has a span", async () => {
	const { span, answer } = await ask({ name: "north quay", gauge: shows(7.5), spare: shows(1) });
	assert.equal(answer, 7.5);
	assertFine(span);
	assert.equal(span.attributes["water.spare"], false);
	const dry = await ask({ name: "slipway", gauge: shows(0) });
	assert.equal(dry.answer, 0, "no water is an answer too");
	assert.equal(dry.span.attributes["water.spare"], false);
});

test("a berth without a gauge has a span like any other", async () => {
	const { span, answer } = await ask({ name: "old pier" });
	assert.equal(answer, undefined);
	assertFine(span);
	assert.equal(span.attributes["water.spare"], undefined, "no gauge has given a depth");
});

test("when no gauge works, the span and the caller both get the error", async () => {
	const last = new RangeError("the float is stuck");
	const { span, answer } = await ask({ name: "south quay", gauge: fails(new Error("no power")), spare: fails(last) });
	assert.equal(answer, last, "what the caller got");
	assert.equal(SpanStatusCode[span.status.code], "ERROR", "the status of a span whose work failed");
	assert.equal(span.attributes["error.type"], "RangeError");
	assert.equal(span.attributes["water.spare"], undefined, "no gauge has given a depth");

	const without = await ask({ name: "fish dock", gauge: fails(new Error("no power")) });
	assert.ok(without.answer instanceof GaugeError, `the caller got ${without.answer}`);
	assert.equal(SpanStatusCode[without.span.status.code], "ERROR", "the status of a span whose work failed");
	assert.equal(without.span.attributes["error.type"], "GaugeError");
});

test("a failure that the spare gauge makes good is no error", async () => {
	const { span, answer } = await ask({ name: "north quay", gauge: fails(new Error("no power")), spare: shows(6) });
	assert.equal(answer, 6);
	assertFine(span);
	assert.equal(span.attributes["water.spare"], true);
});

// The gauge answers only when the test lets it. By then the span must not be over.
test("a span lasts as long as its work", async () => {
	const spans = record();
	const { promise: depth, resolve: answer } = Promise.withResolvers<number>();
	const { promise: asked, resolve: isAsked } = Promise.withResolvers<void>();
	const water = waterAt({
		name: "north quay",
		gauge: () => {
			isAsked();
			return depth;
		},
	});
	await within(asked, "waterAt has not asked the gauge");
	await new Promise((resolve) => setImmediate(resolve));
	const early = spans.ended().length;
	answer(5);
	assert.equal(await within(water, "the gauge had answered, and waterAt was not ready 10 seconds later"), 5);
	assert.equal(early, 0, "the span had ended before the gauge answered");
	assert.equal(spans.ended().length, 1);
});
