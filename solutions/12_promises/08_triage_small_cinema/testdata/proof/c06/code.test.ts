import assert from "node:assert/strict";
import { test } from "node:test";
import { startShow, type Hall } from "./code.ts";

test("a film that is taken off during the warm-up", async () => {
	const warm = Promise.withResolvers<void>();
	const hall: Hall = { film: { title: "Metropolis" } };
	const show = startShow(hall, () => warm.promise);
	hall.film = null;
	warm.resolve();
	await assert.rejects(show, TypeError);
});

test("nobody touches the programme", async () => {
	assert.equal(await startShow({ film: { title: "Metropolis" } }, async () => {}), "Now showing: Metropolis");
});
