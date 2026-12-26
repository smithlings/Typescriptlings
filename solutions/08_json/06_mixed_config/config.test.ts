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
	assert.throws(() => loadConfig('{"port":"8080","databaseUrl":"postgres://db.example.com/app"}'), /config\.port/);
	assert.throws(() => loadConfig('{"port":8080,"databaseUrl":"not a url"}'), /config\.databaseUrl/);
	for (const url of ["://", "postgres://db example.com/app"]) {
		assert.throws(
			() => loadConfig(JSON.stringify({ port: 8080, databaseUrl: url })),
			/config\.databaseUrl/,
			`databaseUrl "${url}" was accepted, and it is not a URL`,
		);
	}
	assert.throws(() => loadConfig('{"port":8080,"databaseUrl":"postgres://x","retries":-1}'), /config\.retries/);
	assert.throws(() => loadConfig("[]"), /config/);
});

test("the message about a bad databaseUrl does not show the password in it", () => {
	for (const databaseUrl of ["postgres://app:hunter2@db example.com/app", "app:hunter2@", ["postgres://app:hunter2@db.example.com/app"]]) {
		const text = JSON.stringify({ port: 8080, databaseUrl });
		let message = "";
		try {
			loadConfig(text);
		} catch (err) {
			message = String(err);
		}
		if (message.includes("hunter2")) assert.fail(`for the databaseUrl ${JSON.stringify(databaseUrl)}, the message is: ${message}`);
	}
});
