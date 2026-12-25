import assert from "node:assert/strict";
import { test } from "node:test";
import { assertNoEscapes } from "../../../runner/types.ts";
import { type Book, index } from "./shelf.ts";

const books: Book[] = [
	{ isbn: "978-0-14-044913-6", title: "Crime and Punishment", author: "Dostoevsky" },
	{ isbn: "978-0-441-47812-5", title: "The Left Hand of Darkness", author: "Le Guin" },
	{ isbn: "0441478123", title: "The Lathe of Heaven", author: "Le Guin" },
];

test("a book is found by its ISBN", () => {
	const byIsbn = index(books, "isbn");
	assert.equal(byIsbn.get("978-0-441-47812-5"), books[1]);
	assert.equal(byIsbn.get("0441478123"), books[2]);
	const none: Book[] = [];
	assert.equal(index(none, "isbn").get("0441478123"), undefined);
});

test("whatever is typed at the desk, only a book comes back", () => {
	const byIsbn = index(books, "isbn");
	for (const typed of ["", "constructor", "__proto__", "toString", "441478123", " 0441478123"])
		assert.equal(byIsbn.get(typed), undefined, `"${typed}" is no ISBN of a book here`);
});

test("the list is read once, however often somebody asks", () => {
	let reads = 0;
	const watched = books.map((book) => ({
		...book,
		get isbn() {
			reads++;
			return book.isbn;
		},
	}));
	const byIsbn = index(watched, "isbn");
	byIsbn.get("0441478123");
	const first = reads;
	for (let i = 0; i < 100; i++) byIsbn.get("0441478123");
	assert.equal(reads, first, `100 more questions read ${reads - first} more books`);
});

test("nothing silences the compiler", () => assertNoEscapes(import.meta.dirname, { why: "the desk trusts that what it gets is a book" }));
