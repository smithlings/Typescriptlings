import assert from "node:assert/strict";
import { test } from "node:test";
import * as garden from "./plan.ts";

// Stage 3: the tablet had trouble with widths like 0.55. From now on both apps write
// files of version 3: they begin with {"version":3, ...}, and a bed has "widthCm":55, a
// whole number, instead of "width":0.55. In your `Plan` the width stays in metres. So this is
// the one thing that may change when a plan is saved: 1.234 m comes back as 1.23 m.
//
// Nobody will convert the old files. They have no version, and they still have to open.
//
// Last week somebody opened a new plan with an old app and saved it, and all notes were
// gone. So `load` throws an error for a version that it does not know yet. The
// message has the number of that version.

interface Shown {
	name: string;
	beds: { name: string; width: number; plants: { name: string; count: number; sown?: Date | undefined }[]; notes: Map<string, string> }[];
}

// The cast lets this file compile whatever your types look like.
const { save, load } = garden as unknown as { save(plan: Shown): string; load(text: string): Shown };

const withWidth = (width: number): Shown => ({ name: "Shed", beds: [{ name: "North", width, plants: [], notes: new Map() }] });

test("stage 3: a new file has a version and whole centimetres", () => {
	for (const [width, cm] of [
		[0.55, 55],
		[1.15, 115],
		[0.29, 29],
		[0.02, 2],
		[30, 3000],
		[0, 0],
	] as const) {
		const file = JSON.parse(save(withWidth(width)));
		assert.deepEqual([file.version, file.beds[0].widthCm, file.beds[0].width], [3, cm, undefined], `a bed that is ${width} m wide`);
		assert.equal(load(save(withWidth(width))).beds[0]?.width, width);
	}
});

test("stage 3: a width is rounded to the centimetre", () => {
	const text = save(withWidth(1.234));
	assert.deepEqual([JSON.parse(text).beds[0].widthCm, load(text).beds[0]?.width], [123, 1.23]);
});

test("stage 3: files of all three versions can be opened", () => {
	const first = load('{"name":"Shed","beds":[{"name":"North","width":1.2,"plants":[{"name":"Leek","count":12}]}]}');
	const second = load(
		'{"name":"Shed","beds":[{"name":"North","width":1.2,"plants":[{"name":"Leek","count":12,"sown":"2026-04-12"}],"notes":{"Sun":"Until noon"}}]}',
	);
	const third = load(
		'{"version":3,"name":"Shed","beds":[{"name":"North","widthCm":120,"plants":[{"name":"Leek","count":12,"sown":"2026-04-12"}],"notes":{"Sun":"Until noon"}}]}',
	);
	assert.deepEqual(
		[first, second, third].map((plan) => plan.beds[0]?.width),
		[1.2, 1.2, 1.2],
	);
	assert.deepEqual(
		[first, second, third].map((plan) => plan.beds[0]?.notes.get("Sun")),
		[undefined, "Until noon", "Until noon"],
	);
	assert.deepEqual(
		[second, third].map((plan) => plan.beds[0]?.plants[0]?.sown?.toISOString().slice(0, 10)),
		["2026-04-12", "2026-04-12"],
	);
});

test("stage 3: a file from a newer app is refused", () => {
	const newer = '{"version":4,"name":"Shed","beds":[],"paths":[{"from":"gate"}]}';
	assert.throws(() => load(newer), /\b4\b/, "if this plan is opened and saved, its paths are gone");
	const other = '{"version":12,"name":"Shed","areas":[]}';
	assert.throws(() => load(other), /\b12\b/, "nobody knows what else is new in that version, so look at the number first");
});
