import assert from "node:assert/strict";
import { test } from "node:test";
import { authApp, type Verify } from "./auth.ts";

const verify: Verify = async (token) => {
	if (token === "tok_ada") return "usr_ada";
	if (token === "tok_old") throw new Error("token expired");
	if (token === "tok_revoked") throw "token revoked";
	throw { code: 17 };
};

function get(token?: string): Promise<Response> | Response {
	const headers: Record<string, string> = token === undefined ? {} : { authorization: `Bearer ${token}` };
	return authApp(verify).request("/api/me", { headers });
}

test("a valid token reaches the handler", async () => {
	const res = await get("tok_ada");
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { id: "usr_ada" });
});

test("a missing token is a 401", async () => {
	assert.equal((await get()).status, 401);
});

test("a refused token is a 401 with the verifier's reason", async () => {
	for (const [token, reason] of [
		["tok_old", "token expired"],
		["tok_revoked", "token revoked"],
		["tok_odd", "[object Object]"],
	] as const) {
		const res = await get(token);
		assert.equal(res.status, 401);
		const body = (await res.json()) as { error?: unknown };
		assert.deepEqual(
			body,
			{ error: reason },
			`the verifier refused ${token} with ${JSON.stringify(reason)}, and the client got ${JSON.stringify(body)}`,
		);
	}
});
