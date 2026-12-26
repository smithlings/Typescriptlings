import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import * as learner from "./change.ts";

// Stage 2: colleagues write changes in the code, and there the compiler can look at the path:
//
//	change(settings, ["shop", "hours", 0, "open"], 9)
//
//  - A wrong value, or a place that these settings do not have, such as the `length` of a text, does
//    not compile. For a wrong place the message says more than "never", as in 08_optional_route_parts.
//  - Fields are written out, a place in a list may be a variable. It runs like `changeFromRequest`.
//
// This finds the type after two steps, and its dead ends still say `never`. Yours takes any number
// of steps. `[infer First, ...infer Rest]` splits a path into the first step and a list of the others.
//
//	type Step<T, Key> = T extends readonly (infer Item)[]
//		? (Key extends number ? Item : never) : (Key extends keyof T ? T[Key] : never);
//	type AtTwo<T, Path> = Path extends readonly [infer One, infer Two] ? Step<Step<T, One>, Two> : never;
//	function f<const Path>(path: Path) // f(["shop", 0]) keeps "shop" and 0, not only string | number

/** The first tests only run the code, so they also run while its types are not finished. */
type Loose = <T>(settings: T, path: unknown, value: unknown) => T;
const change = learner.change as unknown as Loose;

const make = () => ({
	shop: { name: "Lamps", hours: [{ open: 10, close: 18 }] },
	mail: { on: false, footer: "" },
	tags: ["light", "home"],
});

test("stage 2: change does what changeFromRequest does", () => {
	const settings = make();
	const later = change(settings, ["shop", "hours", 0, "open"], 9);
	assert.deepEqual(later, { ...make(), shop: { name: "Lamps", hours: [{ open: 9, close: 18 }] } });
	assert.deepEqual(settings, make(), "the settings from before have changed");
	assert.equal(later.mail, settings.mail, "mail is a new object, and nothing in it has changed");
	assert.throws(() => change(make(), ["shop", "hours", 9, "open"], 9), Error, "the type allows a tenth day, and there is one");
	assert.throws(() => change(make(), ["tags", 2], "new"), Error);
});

const head = `import * as learner from "./change.ts";
const { change, changeFromRequest } = learner;
interface Settings {
	shop: { name: string; hours: { open: number; close: number }[] };
	mail: { on: boolean; look: "plain" | "colour" };
	tags: readonly string[];
}
declare const settings: Settings;
export const used = [change, changeFromRequest, settings];
`;
const good = (call: string) => ({ accepts: `${head}export const later: Settings = ${call};` });
const bad = (call: string, why = "") => ({ refuses: `${head}${call};`, at: call, why });
/** Nobody can guess from "never" that the path has a mistake in it. */
const noPlace = (call: string, why = "") => ({ ...bad(call, why), not: ["never"] });

test("stage 2: a colleague can write only changes that fit", () =>
	assertCallers(import.meta.dirname, [
		good('change(settings, ["shop", "hours", 0, "open"], 9)'),
		good('change(settings, ["mail", "on"], true)'),
		good('change(settings, ["mail", "on"], settings.mail.on)'),
		good('change(settings, ["mail", "look"], "plain")'),
		good('change(settings, ["tags", 0], "new")'),
		good('changeFromRequest(settings, JSON.parse("[]"), JSON.parse("0"))'),
		{ accepts: `${head}declare const day: number;\nchange(settings, ["shop", "hours", day, "close"], 20);` },
		noPlace('change(settings, ["shop", "opne"], 9)'),
		noPlace('change(settings, ["shop", "hours", 0, "opne"], 9)'),
		noPlace('change(settings, ["shop", "hours", "0", "open"], 9)'),
		bad('change(settings, ["shop", "hours", 0, "open"], "9")'),
		bad('change(settings, ["mail", "look"], "loud")', "Only two looks exist."),
		bad('change(settings, ["mail", "on"], 1)'),
		{ refuses: `${head}const path = ["shop", "opne"];\nchange(settings, path, 9);`, at: "change(settings, path, 9)" },
		noPlace('change(settings, ["mail"], { on: true, look: "plain" })', "A change replaces one value and no whole object."),
		noPlace('change(settings, ["tags"], ["one"])'),
		noPlace('change(settings, ["tags", "length"], 0)'),
		noPlace('change(settings, ["shop", "name", "length"], 0)'),
	]));

test("stage 2: settings of another program have other places", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}declare const plan: { a: { b: { c: { d: number[][] } } } };\nchange(plan, ["a", "b", "c", "d", 0, 1], 3);` },
		{ accepts: `${head}declare const house: { rooms: { "1": string } };\nchange(house, ["rooms", "1"], "kitchen");` },
		{ refuses: `${head}declare const radio: { volume: number };\nchange(radio, ["shop", "name"], "Lamps");`, at: "change(radio" },
	]));
