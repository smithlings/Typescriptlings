import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "./config.ts";
import { ResetService } from "./reset.ts";

const env = { APP_URL: "https://app.example.com", RESET_TTL_MIN: "15" };

test("the reset link uses the configured URL and lifetime", () => {
	const service = new ResetService(loadConfig(env));
	assert.deepEqual(service.link("tok_1", 1_000), {
		url: "https://app.example.com/reset?token=tok_1",
		expiresAt: 1_000 + 15 * 60_000,
	});
});

test("the lifetime defaults to 30 minutes", () => {
	assert.equal(loadConfig({ APP_URL: "https://app.example.com" }).resetTtlMinutes, 30);
});

test("a missing or bad variable stops startup and names the variable", () => {
	assert.throws(() => loadConfig({}), /APP_URL/);
	assert.throws(() => loadConfig({ APP_URL: "localhost:3000" }), /APP_URL/);
	assert.throws(() => loadConfig({ APP_URL: "https://app.example.com", RESET_TTL_MIN: "ten" }), /RESET_TTL_MIN/);
});

test("the service does not read process.env when handling a request", () => {
	const service = new ResetService(loadConfig(env));
	const saved = process.env.APP_URL;
	process.env.APP_URL = "https://wrong.example.com";
	try {
		assert.match(
			service.link("tok_2", 0).url,
			/^https:\/\/app\.example\.com\//,
			"after process.env.APP_URL changed, the link used the new value, not the config the service was built with",
		);
	} finally {
		if (saved === undefined) delete process.env.APP_URL;
		else process.env.APP_URL = saved;
	}
});
