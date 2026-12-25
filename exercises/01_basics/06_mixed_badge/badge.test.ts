import assert from "node:assert/strict";
import { test } from "node:test";
import { badge } from "./badge.ts";

test("a count is shown after the name", () => {
	assert.equal(badge("Grace Hopper", "7"), "Grace Hopper (7)");
});

test("counts over 99 are capped", () => {
	assert.equal(badge("Grace Hopper", "250"), "Grace Hopper (99+)");
});

test("zero, empty and junk counts show no badge", () => {
	for (const header of ["0", "", "7 messages", "-1", "2.5", "0x10", "1e2"]) {
		assert.equal(badge("Grace", header), "Grace", `header ${JSON.stringify(header)} should show no count`);
	}
});

test("long names are cut by visible characters", () => {
	assert.equal(badge("🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊", "1"), "🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊… (1)");
});
