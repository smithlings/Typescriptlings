import assert from "node:assert/strict";
import { test } from "node:test";
import { type Check, statusApp } from "./status.ts";

const up: Check = async () => {};
const down: Check = async () => {
	throw new Error("connect ECONNREFUSED cache.example.invalid:6379");
};

test("everything up is a 200 listing every check", async () => {
	const res = await statusApp({ database: up, cache: up, queue: up }).request("/status");
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { database: "up", cache: "up", queue: "up" });
});

test("one check down is a 503 that still reports the others", async () => {
	const res = await statusApp({ database: up, cache: down, queue: up }).request("/status");
	assert.equal(res.status, 503, `one failed check made the whole page a ${res.status}`);
	assert.deepEqual(await res.json(), { database: "up", cache: "down", queue: "up" });
});

test("every check runs even when an earlier one fails", async () => {
	const ran: string[] = [];
	const track =
		(name: string, check: Check): Check =>
		async () => {
			ran.push(name);
			await check();
		};
	const res = await statusApp({ database: track("database", down), cache: track("cache", down), queue: track("queue", up) }).request(
		"/status",
	);
	assert.deepEqual(ran, ["database", "cache", "queue"]);
	assert.deepEqual(await res.json(), { database: "down", cache: "down", queue: "up" });
});
