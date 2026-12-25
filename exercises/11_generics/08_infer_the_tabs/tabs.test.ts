import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import { tabs } from "./tabs.ts";

const list = '[{ id: "sound", label: "Sound" }, { id: "light", label: "Light" }]';
const head = `import { tabs } from "./tabs.ts";\n`;

test("show() opens another tab", () => {
	const page = tabs(
		[
			{ id: "sound", label: "Sound" },
			{ id: "light", label: "Light" },
		],
		"sound",
	);
	assert.deepEqual(page.labels(), ["Sound", "Light"]);
	assert.equal(page.current(), "sound");
	page.show("light");
	assert.equal(page.current(), "light");
});

test("the page starts with a tab from the list", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}tabs(${list}, "light");` },
		{ refuses: `${head}tabs(\n${list},\n"display",\n);`, at: '"display"', says: ["display"] },
	]));

test("show() takes only tabs from the list, and current() returns one of them", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}const page = tabs(${list}, "sound");\npage.show("light");` },
		{ refuses: `${head}const page = tabs(${list}, "sound");\npage.show("display");`, at: "display" },
		{ accepts: `${head}export const open: "sound" | "light" = tabs(${list}, "sound").current();` },
		{
			refuses: `${head}export const open: "sound" = tabs(${list}, "sound")\n.current();`,
			at: "open",
			why: "The open tab can also be light.",
		},
	]));

test("a list that is as const works too", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}const list = ${list} as const;\ntabs(list, "light").show("sound");` },
		{ refuses: `${head}const list = ${list} as const;\ntabs(list, "display");`, at: "tabs(list" },
	]));

test("an id that is only known as text is checked when the page runs", () => {
	const fromFile: { id: string; label: string }[] = JSON.parse('[{"id":"news","label":"News"},{"id":"jazz","label":"Jazz"}]');
	const page = tabs(fromFile, "news");
	page.show("jazz");
	assert.throws(() => page.show("rock"), { name: "RangeError", message: /rock/ });
	assert.equal(page.current(), "jazz");
	assert.throws(() => tabs(fromFile, "folk"), { name: "RangeError", message: /folk/ });
});
