import assert from "node:assert/strict";
import { test } from "node:test";
import * as garden from "./plan.ts";

// Stage 2: gardeners want to write more down. A plant gets the day it was sown,
// `sown`, a Date that is missing while it is still in the bag. A bed gets
// `notes`, a Map from a title to a text. Add both to your types.
//
// The tablet reads the same files. There a day looks like "2026-04-12" (midnight in
// UTC), and the notes are an object: {"Slugs":"Beer trap by the wall"}.
//
// The files of stage 1 still have to open. Their beds have no notes yet.

// A tablet in New York is five hours behind UTC, and a day must stay the same day there.
process.env.TZ = "America/New_York";

interface Shown {
	name: string;
	beds: { name: string; width: number; plants: { name: string; count: number; sown?: Date | undefined }[]; notes: Map<string, string> }[];
}

// The cast lets this file compile before your types have the new fields.
const { save, load } = garden as unknown as { save(plan: Shown): string; load(text: string): Shown };

const day = (text: string): Date => new Date(`${text}T00:00:00Z`);
const plan = (): Shown => ({
	name: "Shed",
	beds: [
		{
			name: "North",
			width: 1.2,
			plants: [
				{ name: "Leek", count: 12, sown: day("2026-04-12") },
				{ name: "Kale", count: 4 },
			],
			notes: new Map([
				["Slugs", "Beer trap by the wall"],
				["Water", ""],
			]),
		},
	],
});

test("stage 2: days and notes come back as a Date and a Map", () => {
	const [bed] = load(save(plan())).beds;
	assert.ok(bed?.plants[0]?.sown instanceof Date, `sown came back as ${JSON.stringify(bed?.plants[0]?.sown)}, which is no Date`);
	assert.equal(bed.plants[0].sown.getTime(), day("2026-04-12").getTime());
	assert.equal(bed.plants[1]?.sown, undefined, "Kale is still in the bag");
	assert.ok(bed.notes instanceof Map, "the notes came back as something that is no Map");
	assert.deepEqual([...bed.notes], [...plan().beds[0]!.notes]);
});

test("stage 2: the tablet finds the day and the notes in the file", () => {
	const file = JSON.parse(save(plan()));
	assert.equal(file.beds[0].plants[0].sown, "2026-04-12");
	assert.deepEqual(file.beds[0].notes, { Slugs: "Beer trap by the wall", Water: "" });
	const [bed] = load(
		'{"name":"Roof","beds":[{"name":"Box","width":0.4,"plants":[{"name":"Mint","count":1,"sown":"2026-05-01"}],"notes":{"Sun":"Until noon"}}]}',
	).beds;
	assert.deepEqual([bed?.plants[0]?.sown?.getTime(), bed?.notes.get("Sun")], [day("2026-05-01").getTime(), "Until noon"]);
});

test("stage 2: a note can have any title and any text", () => {
	const mine = plan();
	const notes = [
		["sown", "too early"],
		["2026-04-12", "2026-05-01"],
		["name", ""],
		["notes", "see above"],
		["__proto__", "a joke"],
	] as const;
	mine.beds[0]!.notes = new Map(notes);
	const [bed] = load(save(mine)).beds;
	assert.deepEqual([...(bed?.notes ?? [])], notes);
});

test("stage 2: a file of stage 1 opens with empty notes", () => {
	const old = load('{"name":"Shed","beds":[{"name":"North","width":1.2,"plants":[{"name":"Leek","count":12}]}]}');
	const [bed] = old.beds;
	assert.ok(bed?.notes instanceof Map && bed.notes.size === 0, "a bed from an old file needs an empty Map, so that a note can be added");
	assert.equal(bed.plants[0]?.sown, undefined);
	bed.notes.set("Frost", "Cover it");
	assert.equal(load(save(old)).beds[0]?.notes.get("Frost"), "Cover it");
});

test("stage 2: saving changes nothing in the plan", () => {
	const mine = plan();
	save(mine);
	assert.deepEqual(mine, plan());
});
