import assert from "node:assert/strict";
import { test } from "node:test";
import { tellGuests } from "./code.ts";

/** A mail service that takes this many requests at once. */
function service(limit: number) {
	let open = 0;
	const sent: string[] = [];
	const send = async (guest: string): Promise<void> => {
		if (open === limit) throw new Error("429");
		open++;
		await new Promise(setImmediate);
		open--;
		sent.push(guest);
	};
	return { sent, send };
}

const guests = Array.from({ length: 180 }, (_, i) => `guest ${i}`);

test("everybody hears of it when the service takes 200 at once", async () => {
	const { sent, send } = service(200);
	await tellGuests(guests, send);
	assert.equal(sent.length, 180);
});

test("only the first 50 hear of it when it takes 50", async () => {
	const { sent, send } = service(50);
	await assert.rejects(tellGuests(guests, send), /429/);
	await new Promise(setImmediate);
	assert.equal(sent.length, 50);
});
