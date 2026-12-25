import assert from "node:assert/strict";
import { test } from "node:test";
import { assertNoEscapes } from "../../../runner/types.ts";
import { openEnvelope } from "./bakery.ts";

const meta = { request_id: "req_81" };
const asIs = (data: unknown): unknown => data;
const never = (): never => assert.fail("parseData was called, and there is no data");

function rolls(data: unknown): number {
	if (typeof data !== "number") throw new TypeError(`rolls is ${typeof data}`);
	return data;
}

test("0 rolls are an answer", () => {
	assert.deepEqual(openEnvelope({ data: 0, error: null, meta }, rolls), { ok: true, value: 0, requestId: "req_81" });
	for (const data of [12, false, "", [], {}, [{ name: "Rye", cents: 420 }]]) {
		assert.deepEqual(openEnvelope({ data, error: null, meta }, asIs), { ok: true, value: data, requestId: "req_81" });
	}
	assert.deepEqual(
		openEnvelope({ data: 7, error: null, meta }, (n) => `${rolls(n)} left`),
		{ ok: true, value: "7 left", requestId: "req_81" },
	);
});

test("an error of the bakery arrives with its code and the request id", () => {
	const error = { code: "SOLD_OUT", message: "No rye bread today" };
	const body = { data: null, error, meta: { request_id: "req_82" } };
	assert.deepEqual(openEnvelope(body, never), { ok: false, error, requestId: "req_82" });
	const empty = { code: "", message: "" };
	assert.deepEqual(openEnvelope({ data: null, error: empty, meta }, never), { ok: false, error: empty, requestId: "req_81" });
});

test("fields that nobody knows yet are ignored", () => {
	const error = { code: "CLOSED", message: "Closed on Monday", help: "https://example.com" };
	const answer = openEnvelope({ data: null, error, meta: { ...meta, region: "north" }, version: 2 }, never);
	assert.ok(!answer.ok, "an error became a success");
	assert.deepEqual([answer.error.code, answer.error.message, answer.requestId], ["CLOSED", "Closed on Monday", "req_81"]);
});

test("a body that is no envelope throws", () => {
	const error = { code: "CLOSED", message: "Closed on Monday" };
	const bodies: unknown[] = [
		{ data: null, error: null, meta },
		{ data: 0, error, meta },
		{ data: [], error, meta },
		{ error, meta },
		{ error: null, meta },
		{ data: null, meta },
		{ meta },
		{ data: 5, meta },
		{ data: 5, error: null },
		{ data: 5, error: null, meta: {} },
		{ data: 5, error: null, meta: { request_id: "" } },
		{ data: 5, error: null, meta: { request_id: 81 } },
		{ data: null, error: "sold out", meta },
		{ data: null, error: { code: "CLOSED" }, meta },
		{ data: null, error: { code: 7, message: "Closed" }, meta },
		{ data: 5, error: false, meta },
		null,
		"<html>",
		[],
	];
	const problems = bodies.flatMap((body) => {
		try {
			return [`${JSON.stringify(body)} became ${JSON.stringify(openEnvelope(body, asIs))}`];
		} catch (err) {
			return err instanceof Error ? [] : [`${JSON.stringify(body)} threw something that is no Error`];
		}
	});
	assert.ok(problems.length === 0, problems.join("\n"));
});

test("data that cannot be read throws, with the request id and the first error", () => {
	assert.throws(
		() => openEnvelope({ data: "many", error: null, meta }, rolls),
		(err) =>
			err instanceof Error && err.message.includes("req_81") && err.cause instanceof TypeError && err.cause.message === "rolls is string",
		"the message has to contain req_81, and the cause has to be the error that parseData threw",
	);
});

test("what parseData threw is the cause, also when it is no Error", () => {
	for (const thrown of ["too many rolls", "", 0, null]) {
		const strict = (): never => {
			throw thrown;
		};
		assert.throws(
			() => openEnvelope({ data: 9_000, error: null, meta }, strict),
			(err) => err instanceof Error && err.message.includes("req_81") && err.cause === thrown,
			`parseData threw ${JSON.stringify(thrown)}, and that has to be the cause`,
		);
	}
});

test("nothing silences the compiler", () => assertNoEscapes(import.meta.dirname, { why: "the body comes from another company" }));
