import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { parseEnv } from "node:util";
import { loadEnv } from "./env.ts";

const example = parseEnv(readFileSync(join(import.meta.dirname, ".env.example"), "utf8"));

test("the example file loads", () => {
	const env = loadEnv(example);
	assert.equal(env.port, 8080);
	assert.equal(env.databaseUrl.hostname, "localhost");
	assert.equal(env.logLevel, "debug");
});

test("PORT and LOG_LEVEL have defaults", () => {
	const env = loadEnv({ DATABASE_URL: "postgres://localhost/app" });
	assert.equal(env.port, 3000);
	assert.equal(env.logLevel, "info");
});

test("each bad variable is named in the error", () => {
	const ok = { DATABASE_URL: "postgres://localhost/app" };
	for (const [env, name] of [
		[{ ...ok, PORT: "eighty" }, /PORT/],
		[{ ...ok, PORT: "" }, /PORT/],
		[{ ...ok, PORT: "70000" }, /PORT/],
		[{ ...ok, PORT: "0" }, /PORT/],
		[{ ...ok, PORT: "80.5" }, /PORT/],
		[{}, /DATABASE_URL/],
		[{ DATABASE_URL: "localhost" }, /DATABASE_URL/],
		[{ ...ok, LOG_LEVEL: "verbose" }, /LOG_LEVEL/],
	] as const) {
		assert.throws(() => loadEnv(env), name, `loadEnv(${JSON.stringify(env)}) should throw an error matching ${name}`);
	}
});

test("the message about a bad DATABASE_URL does not show the password in it", () => {
	const DATABASE_URL = "postgres://app:hunter2@db example.com/app";
	assert.throws(
		() => loadEnv({ DATABASE_URL }),
		(err) => {
			assert.ok(!String(err).includes("hunter2"), `this message goes into the log: ${String(err)}`);
			return true;
		},
	);
});
