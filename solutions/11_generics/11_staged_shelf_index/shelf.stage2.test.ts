import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import * as shelf from "./shelf.ts";

// Stage 2: the library has other lists, and wants to look things up in them too. `index`
// now takes a list of any kind of object and any of its fields.
//  - `get` takes only a value of the kind that this field has, and gives an item of
//    that list. A field that the items do not have does not compile.
//  - The value has to be the same, as with `===`: the shelf 7 is not the shelf "7", and
//    null finds the member who has null there.
// Calls from stage 1 still work.

type Loose = (items: readonly object[], field: string) => { get(value: unknown): unknown };
const index = shelf.index as unknown as Loose;

const members = [
	{ card: 7, name: "Noor", locker: "7", mail: null, joined: new Date("2026-05-01") },
	{ card: 0, name: "Ivo", locker: 7, mail: "ivo@example.com", joined: new Date("2026-05-01") },
	{ card: 9, name: "Mia", locker: 8, joined: new Date("2026-06-01") },
];

test("stage 2: members are found by any of their fields", () => {
	assert.equal(index(members, "card").get(7), members[0]);
	assert.equal(index(members, "card").get(0), members[1], "card 0 belongs to Ivo");
	assert.equal(index(members, "name").get("Ivo"), members[1]);
	assert.equal(index(members, "mail").get(null), members[0]);
	assert.equal(index(members, "mail").get(undefined), members[2], "Mia has no mail");
	assert.equal(index(members, "name").get(undefined), undefined);
});

test("stage 2: 7 and the text 7 are two values", () => {
	assert.equal(index(members, "locker").get(7), members[1]);
	assert.equal(index(members, "locker").get("7"), members[0]);
	assert.equal(index(members, "card").get("7"), undefined);
	assert.equal(index(members, "joined").get(members[1]?.joined), members[1], "both joined on one day, but the two Dates are not ===");
});

const head = `import { type Book, index } from "./shelf.ts";
interface Member { card: number; name: string; mail: string | null; joined: Date }
declare const members: Member[];
declare const books: Book[];
`;

test("stage 2: the compiler knows what a field holds, and what comes back", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const m: Member | undefined = index(members, "card").get(7);` },
		{ accepts: `${head}export const m: Member | undefined = index(members, "mail").get(null);` },
		{ accepts: `${head}export const m: Member | undefined = index(members, "joined").get(new Date());` },
		{ accepts: `${head}const all: readonly Book[] = books;\nindex(all, "isbn").get("0441478123");` },
		{ accepts: `${head}export const b: Book | undefined = index(books, "isbn").get("0441478123");` },
		{ refuses: `${head}index(members, "card").get("7");`, at: 'get("7")', why: "The cards have numbers." },
		{ refuses: `${head}index(members, "phone");`, at: '"phone"' },
		{ refuses: `${head}export const name: string = index(members, "card").get(7).name;`, at: "get(7).name" },
		{ refuses: `${head}export const wrong: Book | undefined = index(members, "card").get(7);`, at: "const wrong" },
	]));
