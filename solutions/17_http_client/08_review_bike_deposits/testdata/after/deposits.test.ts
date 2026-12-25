import assert from "node:assert/strict";
import { test } from "node:test";
import { Deposits } from "./deposits.ts";

const { signal } = new AbortController();
const deposit = { id: "d1", bookingId: 7, cents: 15000 };

/** A payment service that gives these answers, one per request. */
function service(...answers: Response[]) {
	const requests: string[] = [];
	const fetcher: typeof fetch = async (input, init) => {
		requests.push(`${init?.method ?? "GET"} ${new URL(String(input)).pathname}`);
		return answers.shift() ?? new Response(null, { status: 500 });
	};
	return { requests, deposits: new Deposits("https://pay.example", fetcher) };
}

test("hold sends the booking and returns the deposit", async () => {
	const { requests, deposits } = service(Response.json(deposit, { status: 201 }));
	assert.deepEqual(await deposits.hold(7, 15000, signal), deposit);
	assert.deepEqual(requests, ["POST /deposits"]);
});

test("find gives undefined for a booking without a deposit", async () => {
	const { deposits } = service(new Response(null, { status: 404 }));
	assert.equal(await deposits.find(7, signal), undefined);
});

test("a request is sent again after a 503", async () => {
	const { requests, deposits } = service(new Response(null, { status: 503 }), Response.json(deposit));
	assert.deepEqual(await deposits.find(7, signal), deposit);
	assert.equal(requests.length, 2);
});

test("a 4xx answer is not tried again", async () => {
	const { requests, deposits } = service(new Response(null, { status: 422 }));
	await assert.rejects(deposits.hold(7, 0, signal), { status: 422 });
	assert.equal(requests.length, 1);
});
