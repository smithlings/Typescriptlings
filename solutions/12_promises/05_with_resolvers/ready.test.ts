import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";
import { listening } from "./ready.ts";

test("resolves when the server starts listening", async () => {
	const server = new EventEmitter();
	const ready = listening(server);
	server.emit("listening");
	await ready;
	assert.equal(server.listenerCount("error"), 0, "the error listener was left behind");
});

test("rejects with the error when the port is taken", async () => {
	const server = new EventEmitter();
	const ready = listening(server);
	const inUse = Object.assign(new Error("listen EADDRINUSE: address already in use :::3000"), { code: "EADDRINUSE" });
	server.emit("error", inUse);
	await assert.rejects(ready, (err) => err === inUse);
	assert.equal(server.listenerCount("listening"), 0, "the listening listener was left behind");
});
