import assert from "node:assert/strict";
import { test } from "node:test";
import { TokenIssuer } from "./token_issuer.ts";

test("a token carries the subject, the key id and its expiry", () => {
	const issuer = new TokenIssuer("key-2026-01", { now: () => 1_000 }, 60_000);
	assert.deepEqual(issuer.issue("usr_1"), { sub: "usr_1", kid: "key-2026-01", exp: 61_000 });
});

test("the issuer's fields are private at runtime", () => {
	const issuer = new TokenIssuer("key-2026-01", { now: () => 0 }, 1);
	assert.deepEqual(Object.keys(issuer), []);
});
