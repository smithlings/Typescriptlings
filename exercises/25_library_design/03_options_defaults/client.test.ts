import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULTS, resolveOptions } from "./client.ts";

const baseUrl = "https://api.example.com";

test("settings the caller leaves out get their defaults", () => {
	assert.deepEqual(resolveOptions({ baseUrl }), { baseUrl, ...DEFAULTS });
});

test("settings the caller gives are kept, including 0", () => {
	const options = resolveOptions({ baseUrl, timeoutMs: 250, retries: 0 });
	assert.equal(options.timeoutMs, 250);
	assert.equal(options.retries, 0, "retries: 0 means 'do not retry'; it is a choice, not a missing value");
	const quiet = resolveOptions({ baseUrl, timeoutMs: 0, userAgent: "" });
	assert.equal(quiet.timeoutMs, 0, "the caller gave timeoutMs: 0 and got something else");
	assert.equal(quiet.userAgent, "", 'the caller gave userAgent: "" and got something else');
});

test("a setting forwarded as undefined gets its default", () => {
	// A caller passing on its own optional config, which has no timeout set.
	const fromEnv: { timeoutMs?: number } = {};
	const options = resolveOptions({ baseUrl, timeoutMs: fromEnv.timeoutMs, userAgent: undefined });
	assert.equal(
		options.timeoutMs,
		5000,
		"{ timeoutMs: undefined } is an object with the key present; copying keys copies the undefined over the default",
	);
	assert.equal(options.userAgent, "acme-billing/1.0");
});
