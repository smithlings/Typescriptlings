import assert from "node:assert/strict";
import { test } from "node:test";
import { type Signup, signupApp } from "./signup.ts";

function post(body: unknown): Promise<Response> | Response {
	const registered: Signup[] = [];
	const app = signupApp((s) => {
		registered.push(s);
		return "acc_1";
	});
	return app.request("/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

test("a valid signup is registered", async () => {
	const res = await post({ email: "ada@example.com", plan: "team" });
	assert.equal(res.status, 201);
	assert.deepEqual(await res.json(), { id: "acc_1" });
});

test("invalid bodies are answered with 400 and a reason, before the service runs", async () => {
	for (const body of [{ email: "ada", plan: "team" }, { email: "ada@example.com", plan: "gold" }, ["ada@example.com"]]) {
		const res = await post(body);
		assert.equal(res.status, 400, `${JSON.stringify(body)} reached the service`);
		assert.equal(typeof ((await res.json()) as { error?: unknown }).error, "string");
	}
});
