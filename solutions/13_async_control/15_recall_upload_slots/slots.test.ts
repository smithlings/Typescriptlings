import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { Slots, withSlot } from "./slots.ts";

test("no more uploads run at once than there are slots", async () => {
	const slots = new Slots(2);
	let running = 0;
	let peak = 0;
	const upload = async (name: string): Promise<string> => {
		running++;
		peak = Math.max(peak, running);
		await setImmediate();
		running--;
		return `stored ${name}`;
	};
	const names = ["a.png", "b.png", "c.png", "d.png", "e.png"];
	const results = await Promise.all(names.map((n) => withSlot(slots, () => upload(n))));
	assert.deepEqual(
		results,
		names.map((n) => `stored ${n}`),
	);
	assert.equal(peak, 2);
	assert.equal(slots.free, 2);
});

test("failed uploads reach the caller and give their slot back", async () => {
	const slots = new Slots(2);
	const rejected = async (): Promise<string> => {
		throw new Error("storage quota exceeded");
	};
	await assert.rejects(withSlot(slots, rejected), /storage quota exceeded/);
	await assert.rejects(withSlot(slots, rejected), /storage quota exceeded/);
	const next = withSlot(slots, async () => "stored f.png");
	const first = await Promise.race([next, setImmediate("still waiting for a slot")]);
	assert.equal(first, "stored f.png", `after two failed uploads the next one is ${first}, with ${slots.free} of 2 slots free`);
});
