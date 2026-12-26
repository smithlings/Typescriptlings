import assert from "node:assert/strict";
import { test } from "node:test";
import { assertNoEscapes } from "../../../runner/types.ts";
import { changeFromRequest } from "./change.ts";

const make = () => ({
	shop: {
		name: "Lamps",
		hours: [
			{ open: 10, close: 18 },
			{ open: 12, close: 16 },
		],
	},
	mail: { on: false, footer: "" },
	tags: ["light", "home"],
	rooms: { "1": "office" },
});

test("one value is new, and everything else is as before", () => {
	const settings = make();
	const later = changeFromRequest(settings, ["shop", "hours", 0, "open"], 9);
	assert.equal(later.shop.hours[0]?.open, 9);
	assert.deepEqual(settings, make(), "the settings from before have changed");
	const wanted = make();
	assert.deepEqual(later, { ...wanted, shop: { ...wanted.shop, hours: [{ open: 9, close: 18 }, wanted.shop.hours[1]] } });
	assert.ok(Array.isArray(later.shop.hours));
	assert.equal(changeFromRequest(settings, ["mail", "on"], true).mail.on, true);
	assert.equal(changeFromRequest(settings, ["mail", "footer"], "Bye").mail.footer, "Bye");
	assert.deepEqual(changeFromRequest(settings, ["tags", 1], "").tags, ["light", ""]);
	assert.equal(changeFromRequest(settings, ["shop", "hours", 1, "open"], 0).shop.hours[1]?.open, 0);
	assert.equal(changeFromRequest(settings, ["rooms", "1"], "kitchen").rooms["1"], "kitchen", "this field is a text of digits");
});

test("a list can stand in a list", () => {
	const plan = {
		days: [
			[8, 12],
			[14, 18],
		],
	};
	const later = changeFromRequest(plan, ["days", 0, 1], 13);
	assert.deepEqual(later.days, [
		[8, 13],
		[14, 18],
	]);
	assert.equal(later.days[1], plan.days[1], "nothing has changed in the second day");
});

test("a part without a change is not redrawn", () => {
	const settings = make();
	const later = changeFromRequest(settings, ["shop", "hours", 0, "open"], 9);
	assert.equal(later.mail, settings.mail, "mail is a new object, and nothing in it has changed");
	assert.equal(later.tags, settings.tags);
	assert.equal(later.shop.hours[1], settings.shop.hours[1]);
	assert.notEqual(later.shop, settings.shop, "the page does not redraw the shop, and still shows 10");
	assert.notEqual(later.shop.hours, settings.shop.hours);
});

function accepted(cases: readonly (readonly [path: unknown, value: unknown])[]): string[] {
	return cases.flatMap(([path, value]) => {
		const settings = make();
		try {
			const later = changeFromRequest(settings, path, value);
			return [`${JSON.stringify(path)} = ${JSON.stringify(value)} gave ${JSON.stringify(later)}`];
		} catch (err) {
			assert.ok(Error.isError(err));
			assert.deepEqual(settings, make(), "refused, and the settings have changed all the same");
			return [];
		}
	});
}

test("a request for a place that does not exist is refused", () => {
	const through = accepted([
		[["shop", "opne"], 9],
		[["shp", "name"], "x"],
		[["shop", "hours", 9, "open"], 9],
		[["shop", "hours", 2, "open"], 9],
		[["shop", "hours", -1, "open"], 9],
		[["shop", "hours", 0.5, "open"], 9],
		[["shop", "hours", "0", "open"], 9],
		[["tags", 2], "new"],
		[["tags", "length"], 0],
		[["rooms", 1], "x"],
		[["shop", "name", 0], "x"],
		[["shop", "name", "length"], 3],
		[["__proto__", "admin"], true],
		[["__proto__", "__proto__"], null],
		[["constructor", "name"], "x"],
		[["mail", "toString", "name"], "x"],
		[[], 9],
		[null, 9],
		["shop", 9],
		[{ 0: "mail", 1: "on", length: 2 }, true],
		[[null], 9],
		[[["mail"], "on"], true],
	]);
	assert.deepEqual(through, []);
	assert.equal(Reflect.get({}, "admin"), undefined, "every object in the program has admin now");
});

test("a request with a value of another kind is refused", () => {
	const through = accepted([
		[["shop", "hours", 0, "open"], "9"],
		[["shop", "hours", 0, "open"], null],
		[["shop", "hours", 0, "open"], undefined],
		[["shop", "name"], 7],
		[["mail", "on"], "false"],
		[["mail", "on"], 0],
		[["mail"], true],
		[["mail"], { on: true, footer: "x" }],
		[["tags"], ["one"]],
		[["tags", 0], ["one"]],
	]);
	assert.deepEqual(through, []);
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, {
		why: "the shop opens at the hour that is written there",
		allow: { cast: "changeFromRequest" },
	}));
