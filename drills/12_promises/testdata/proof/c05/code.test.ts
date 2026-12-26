import assert from "node:assert/strict";
import { test } from "node:test";
import { writeAll } from "./code.ts";

const hours = async (count: number): Promise<number> => {
	let seconds = 0;
	let open = 0;
	const invoices = Array.from({ length: count }, (_, i) => ({ id: String(i) }));
	await writeAll(invoices, async () => {
		assert.equal(++open, 1);
		await null;
		seconds += 4;
		open--;
	});
	return 2 + seconds / 3600;
};

test("picked up at 6:00: everything is there", async () => {
	assert.ok((await hours(1500)) < 6);
});

test("picked up at 3:00: 600 are missing", async () => {
	assert.ok((await hours(1500)) > 3);
	assert.equal(await hours(900), 3);
});
