import assert from "node:assert/strict";
import { test } from "node:test";
import { prizes } from "./code.ts";

const evening = () => [
	{ name: "Ada", points: 1 },
	{ name: "Bo", points: 3 },
	{ name: "Cy", points: 3 },
	{ name: "Di", points: 2 },
];

test("the names are right, and the order of signing up is lost", () => {
	const players = evening();
	assert.deepEqual(prizes(players), ["Bo", "Cy", "Di"]);
	assert.deepEqual(
		players.map((p) => p.name),
		["Bo", "Cy", "Di", "Ada"],
	);
	assert.deepEqual(prizes(evening().slice(0, 1)), ["Ada"]);
});

test("the next tie goes to the wrong player", () => {
	const players = evening();
	prizes(players);
	for (const p of players) p.points = 1;
	assert.equal(prizes(players)[0], "Bo", "Ada signed up first");
});
