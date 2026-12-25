import assert from "node:assert/strict";
import { test } from "node:test";
import { readHire } from "./code.ts";

import { z } from "zod";

test("each booking has its own list", () => {
	const sunday = { day: "2026-03-01" };
	assert.deepEqual(readHire(sunday).extras, ["cleaning"]);
	assert.deepEqual(readHire(sunday).extras, ["cleaning"]);
	assert.deepEqual(readHire({ day: "2026-03-02" }).extras, []);
});

test("a list inside a default object is shared, as the key says", () => {
	const Nested = z.object({ order: z.object({ items: z.array(z.string()) }).default({ items: [] }) });
	Nested.parse({}).order.items.push("tea");
	assert.deepEqual(Nested.parse({}).order.items, ["tea"]);
});
