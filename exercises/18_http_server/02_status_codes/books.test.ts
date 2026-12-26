import assert from "node:assert/strict";
import { test } from "node:test";
import { booksApp } from "./books.ts";

test("an existing book answers 200", async () => {
	const app = booksApp(new Map([["b1", { id: "b1", title: "Dune" }]]));
	const res = await app.request("/books/b1");
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { id: "b1", title: "Dune" });
});

test("a missing book answers 404", async () => {
	const res = await booksApp(new Map()).request("/books/nope");
	assert.equal(res.status, 404, "a 200 with an error body looks like success to every client and cache");
});

test("creating a book answers 201 with its location", async () => {
	const res = await booksApp(new Map()).request("/books", { method: "POST" });
	assert.equal(res.status, 201);
	assert.equal(res.headers.get("location"), "/books/b1");
});
