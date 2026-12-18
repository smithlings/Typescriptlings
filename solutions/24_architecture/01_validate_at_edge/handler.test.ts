import assert from "node:assert/strict";
import { test } from "node:test";
import { createTodo } from "./handler.ts";
import { TodoService } from "./service.ts";

test("a valid body creates a todo with a trimmed title and a real Date", () => {
	const service = new TodoService();
	assert.deepEqual(createTodo(service, { title: " Write report ", dueDate: "2026-03-01T09:00:00Z" }), {
		status: 201,
		body: { id: 1, title: "Write report", dueDate: new Date("2026-03-01T09:00:00Z") },
	});
});

test("bad bodies are a 400 and never reach the service", () => {
	const service = new TodoService();
	for (const body of [
		null,
		"hi",
		{},
		{ title: 42 },
		{ title: "   " },
		{ title: "x", dueDate: "next tuesday" },
		{ title: "x", dueDate: 5 },
	]) {
		let status: number;
		try {
			status = createTodo(service, body).status;
		} catch (err) {
			assert.fail(`${JSON.stringify(body)} threw ${String(err)} from inside the service; want a 400 before the service is called`);
		}
		assert.equal(status, 400, `${JSON.stringify(body)} should be a 400`);
	}
	assert.equal(service.count(), 0, "invalid input reached the service and was stored");
});

test("the service takes the parsed type, not raw request data", () => {
	const service = new TodoService();
	const raw: unknown = { title: "x" };
	// @ts-expect-error: raw request data must be parsed before it reaches the service
	const call = (): unknown => service.create(raw);
	void call;
});
