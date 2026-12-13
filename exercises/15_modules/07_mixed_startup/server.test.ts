import assert from "node:assert/strict";
import { test } from "node:test";
import { config } from "#config";
import { listenAddress } from "./server.ts";

test("the config is loaded before anything imports it", () => {
	assert.equal(config.port, 8080);
});

test("the listen address comes from the config", () => {
	assert.equal(listenAddress(), "http://127.0.0.1:8080");
});
