import assert from "node:assert/strict";
import { test } from "node:test";
import { load, save } from "./plan.ts";

const shed = '{"name":"Shed","beds":[{"name":"North","width":1.2,"plants":[{"name":"Leek","count":12}]}]}';

test("a plan that was saved comes back", () => {
	const plan = load(save(load(shed)));
	assert.deepEqual([plan.name, plan.beds.length], ["Shed", 1]);
	const [bed] = plan.beds;
	assert.deepEqual([bed?.name, bed?.width, bed?.plants.length], ["North", 1.2, 1]);
	assert.deepEqual([bed?.plants[0]?.name, bed?.plants[0]?.count], ["Leek", 12]);
	const odd = load(save(load('{"name":"2026-04-12","beds":[{"name":"","width":3,"plants":[{"name":"Bean","count":0}]}]}')));
	assert.deepEqual(
		[odd.name, odd.beds[0]?.name, odd.beds[0]?.plants[0]?.count],
		["2026-04-12", "", 0],
		"a name can be any text, and a count can be 0",
	);
	assert.deepEqual(load(save({ name: "Empty", beds: [] })).beds, []);
});

test("a file that the tablet wrote can be opened", () => {
	const plan = load(
		'{"name":"Roof","beds":[{"name":"Box","width":0.4,"plants":[]},{"name":"Tub","width":0.55,"plants":[{"name":"Mint","count":1}]}]}',
	);
	assert.deepEqual(
		plan.beds.map((bed) => [bed.name, bed.width, bed.plants.length]),
		[
			["Box", 0.4, 0],
			["Tub", 0.55, 1],
		],
	);
});
