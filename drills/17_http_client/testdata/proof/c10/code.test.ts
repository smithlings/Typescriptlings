import assert from "node:assert/strict";
import { test } from "node:test";
import { orderRoses } from "./code.ts";

/** A wholesaler that is too slow to answer the first request, and has the order all the same. */
function wholesaler(recognises: boolean) {
	const delivered: string[] = [];
	let requests = 0;
	const post = async (body: string): Promise<Response> => {
		const { reference } = JSON.parse(body) as { reference: string };
		if (!recognises || !delivered.includes(reference)) delivered.push(reference);
		if (++requests === 1) throw new Error("no answer within 5 s");
		return new Response("ok");
	};
	return { delivered, post };
}

test("the wholesaler recognises the reference: one delivery", async () => {
	const w = wholesaler(true);
	assert.equal(await orderRoses(w.post, "R-7", 40), true);
	assert.deepEqual(w.delivered, ["R-7"]);
});

test("the wholesaler does not look at the reference: two deliveries", async () => {
	const w = wholesaler(false);
	assert.equal(await orderRoses(w.post, "R-7", 40), true);
	assert.deepEqual(w.delivered, ["R-7", "R-7"]);
});
