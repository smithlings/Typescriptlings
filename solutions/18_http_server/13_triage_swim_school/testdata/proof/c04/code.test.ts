import assert from "node:assert/strict";
import { test } from "node:test";
import { withCleaning } from "./code.ts";

test("while it is closed, no route runs", async () => {
	let closed = true;
	let booked = 0;
	const app = withCleaning(() => closed);
	app.post("/bookings", (c) => c.text(`${++booked}`, 201));
	const res = await app.request("/bookings", { method: "POST" });
	assert.deepEqual([res.status, res.headers.get("retry-after"), booked], [503, "3600", 0]);
	closed = false;
	assert.equal((await app.request("/bookings", { method: "POST" })).status, 201);
});
