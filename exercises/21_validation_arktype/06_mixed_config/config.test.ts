import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "./config.ts";

test("a valid config is loaded, with retries defaulting to 3", () => {
	assert.deepEqual(loadConfig('{"port":8080,"databaseUrl":"postgres://db.example.com/app"}'), {
		port: 8080,
		databaseUrl: "postgres://db.example.com/app",
		retries: 3,
	});
});

test("retries of 0 is kept", () => {
	assert.equal(loadConfig('{"port":8080,"databaseUrl":"postgres://db.example.com/app","retries":0}').retries, 0);
});

test("each bad field is named in the error", () => {
	assert.throws(() => loadConfig('{"port":"8080","databaseUrl":"postgres://db.example.com/app"}'), /port/);
	assert.throws(() => loadConfig('{"port":8080,"databaseUrl":"not a url"}'), /databaseUrl/);
	assert.throws(() => loadConfig('{"port":8080,"databaseUrl":"postgres://x","retries":-1}'), /retries/);
});

test("malformed JSON is refused like any other problem", () => {
	assert.throws(() => loadConfig("{port: 8080"), /JSON/);
});
