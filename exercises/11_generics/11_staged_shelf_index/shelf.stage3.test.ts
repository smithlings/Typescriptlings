import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import * as shelf from "./shelf.ts";

// Stage 3: the library buys second copies, and wants to look up books by their author. So
// several items can have the same value now, and none of them may vanish.
//  - `all(value)` gives all items with this value, in the order of the list, and an
//    empty list if there are none.
//  - `get(value)` stays for the callers who want one. It gives the first of them.
//  - Callers sort and shorten the list that they get. The next caller must not notice.

type Loose = (items: readonly object[], field: string) => { get(value: unknown): unknown; all(value: unknown): unknown[] };
const index = shelf.index as unknown as Loose;

const books = [
	{ isbn: "0441478123", title: "The Lathe of Heaven", author: "Le Guin", copy: 1 },
	{ isbn: "978-0-14-044913-6", title: "Crime and Punishment", author: "Dostoevsky", copy: 1 },
	{ isbn: "0441478123", title: "The Lathe of Heaven", author: "Le Guin", copy: 2 },
	{ isbn: "978-0-441-47812-5", title: "The Left Hand of Darkness", author: "Le Guin", copy: 1 },
];

test("stage 3: no book vanishes", () => {
	const byAuthor = index(books, "author");
	assert.deepEqual(byAuthor.all("Le Guin"), [books[0], books[2], books[3]]);
	assert.deepEqual(byAuthor.all("Dostoevsky"), [books[1]]);
	assert.deepEqual(byAuthor.all("constructor"), []);
	assert.deepEqual(index(books, "copy").all(1), [books[0], books[1], books[3]]);
});

test("stage 3: who asks for one book gets the first copy", () => {
	assert.equal(index(books, "isbn").get("0441478123"), books[0]);
	assert.equal(index(books, "author").get("Nobody"), undefined);
});

test("stage 3: what a caller does with the list is his own business", () => {
	const byAuthor = index(books, "author");
	byAuthor.all("Le Guin").reverse().pop();
	assert.deepEqual(byAuthor.all("Le Guin"), [books[0], books[2], books[3]], "the caller before took a book out of his list");
	byAuthor.all("Nobody").push(books[1]);
	assert.deepEqual(byAuthor.all("Nobody"), []);
	assert.equal(books.length, 4);
});

const head = 'import { type Book, index } from "./shelf.ts";\ndeclare const books: Book[];\n';

test("stage 3: the compiler knows what is in the list", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const list: Book[] = index(books, "author").all("Le Guin");` },
		{ refuses: `${head}index(books, "author").all(7);`, at: "all(7)" },
	]));
