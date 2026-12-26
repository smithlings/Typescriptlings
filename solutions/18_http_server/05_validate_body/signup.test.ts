import assert from "node:assert/strict";
import { test } from "node:test";
import { type Signup, signupApp } from "./signup.ts";

async function post(body: unknown): Promise<{ res: Response; registered: Signup[] }> {
	const registered: Signup[] = [];
	const app = signupApp((s) => {
		registered.push(s);
		return "acc_1";
	});
	const res = await app.request("/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
	return { res, registered };
}

test("a valid signup is registered", async () => {
	const { res, registered } = await post({ email: "ada@example.com", plan: "team" });
	assert.equal(res.status, 201);
	assert.deepEqual(await res.json(), { id: "acc_1" });
	assert.deepEqual(registered, [{ email: "ada@example.com", plan: "team" }]);
});

test("invalid bodies are answered with 400 and a reason, before the service runs", async () => {
	for (const body of [{ email: "ada", plan: "team" }, { email: "ada@example.com", plan: "gold" }, ["ada@example.com"]]) {
		const { res, registered } = await post(body);
		assert.deepEqual(registered, [], `the service was asked to register ${JSON.stringify(body)}`);
		assert.equal(res.status, 400, `${JSON.stringify(body)} was answered ${res.status}, want 400`);
		assert.equal(typeof ((await res.json()) as { error?: unknown }).error, "string");
	}
});
