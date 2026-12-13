import assert from "node:assert/strict";
import { test } from "node:test";
import { leaderboard, scores } from "./leaderboard.ts";

test("players are numbered from 1", () => {
	assert.deepEqual(leaderboard(["ada", "grace", "linus"]), ["1. ada", "2. grace", "3. linus"]);
});

test("scores pairs each name with its score", () => {
	assert.deepEqual(scores({ ada: 3, linus: 1 }), ["ada: 3", "linus: 1"]);
});
