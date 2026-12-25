import assert from "node:assert/strict";
import { test } from "node:test";
import { type Handlers, screen } from "./code.ts";

test("each event has its function, and none can be left out", () => {
	assert.equal(screen.onEnter({ ticket: "T1" }), "welcome, T1");
	assert.equal(screen.onStuck({ since: "9:00" }), "stuck since 9:00");
	const { onEnter, onLeave, onStuck } = screen;
	// @ts-expect-error onStuck is missing
	const short: Handlers = { onEnter, onLeave };
	const all: Handlers = { onEnter, onLeave, onStuck };
	assert.equal(Object.keys(short).length + 1, Object.keys(all).length);
});
