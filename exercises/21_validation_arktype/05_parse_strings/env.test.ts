import assert from "node:assert/strict";
import { test } from "node:test";
import { loadEnv } from "./env.ts";

const DATABASE_URL = "postgres://db.example.com/app";

test("variables are converted to their types", () => {
	assert.deepEqual(loadEnv({ PORT: "8080", DATABASE_URL, DEBUG: "true" }), { port: 8080, databaseUrl: DATABASE_URL, debug: true });
});

test("unset variables get their defaults", () => {
	assert.deepEqual(loadEnv({ DATABASE_URL }), { port: 3000, databaseUrl: DATABASE_URL, debug: false });
});

test("a bad variable stops startup, naming the variable", () => {
	assert.throws(() => loadEnv({ PORT: "80a", DATABASE_URL }), /PORT/);
	assert.throws(() => loadEnv({ PORT: "70000", DATABASE_URL }), /PORT/);
	assert.throws(() => loadEnv({ DATABASE_URL, DEBUG: "yes please" }), /DEBUG/);
	assert.throws(() => loadEnv({}), /DATABASE_URL/);
});
