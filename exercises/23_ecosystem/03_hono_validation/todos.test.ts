import assert from "node:assert/strict";
import { test } from "node:test";
import { todoApp } from "./todos.ts";

async function post(body: unknown): Promise<Response> {
	return todoApp().request("/todos", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(body),
	});
}

test("a valid todo is created", async () => {
	const res = await post({ title: "buy milk" });
	assert.equal(res.status, 201);
	assert.deepEqual(await res.json(), { title: "buy milk", id: 1, done: false });
});

test("an empty title is a 400 naming the field", async () => {
	const res = await post({ title: "" });
	assert.equal(res.status, 400, "the body reached the handler unchecked");
	assert.deepEqual(await res.json(), { errors: [{ path: "title", message: "must be non-empty" }] });
});

test("keys the API does not accept are refused, not stored", async () => {
	const res = await post({ title: "buy milk", admin: true });
	assert.equal(res.status, 400, "an undeclared key such as admin must not get through");
});
