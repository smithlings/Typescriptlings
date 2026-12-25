import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { withRetry } from "./retry.ts";

const head = `import { withRetry } from "./retry.ts";
interface Book { title: string }
interface Shelf { name: string }
declare function findBook(id: string): Promise<Book>;
declare function findBook(ids: string[]): Promise<Book[]>;
declare namespace findBook { let table: string }
declare function newest<T extends { year: number }>(list: readonly T[], count?: number): Promise<T>;
declare function countOn(this: Shelf, floor: number): Promise<number>;
const find = withRetry(findBook);
const pick = withRetry(newest);
const count = withRetry(countOn);
export const used = [find, pick, count];
`;

test("an overloaded function can still be called in both ways", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const one: Promise<Book> = find("b1");` },
		{ accepts: `${head}export const many: Promise<Book[]> = find(["b1", "b2"]);` },
		{ refuses: `${head}find(7);`, at: "7" },
		{ refuses: `${head}find("b1").then((book) => book.length);`, at: "length" },
	]));

test("a generic function still answers with the type that it was given", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const pages: Promise<number> = pick([{ year: 2020, pages: 300 }]).then((book) => book.pages);` },
		{ accepts: `${head}export const two = pick([{ year: 2020 }], 2);` },
		{ refuses: `${head}pick([{ pages: 300 }]);`, at: "pages: 300" },
	]));

test("a function that needs its object cannot be called without it", () =>
	assertCallers(import.meta.dirname, [
		{
			accepts: `${head}const travel = { name: "Travel", count };
export const books: Promise<number> = travel.count(2);`,
		},
		{ refuses: `${head}count(2);`, at: "count(2)" },
	]));

test("the type has the fields of the function", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const table: string = find.table;` },
		{ refuses: `${head}find.tabel;`, at: "tabel" },
	]));

test("a function without a promise is refused", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}withRetry((cents: number) => cents * 2);`, at: "(cents: number) => cents * 2" },
		{ refuses: `${head}withRetry(JSON.stringify);`, at: "JSON.stringify" },
	]));

/** Fails as often as asked, then answers. */
function flaky<T>(failures: number, answer: T) {
	const calls: unknown[][] = [];
	const fn = async (...args: unknown[]): Promise<T> => {
		calls.push(args);
		if (calls.length <= failures) throw new Error(`failure ${calls.length}`);
		return answer;
	};
	return { fn, calls };
}

test("it tries three times at most, with the same arguments", async () => {
	for (const failures of [0, 1, 2]) {
		const { fn, calls } = flaky(failures, "Dune");
		assert.equal(await withRetry(fn)("b1", 2), "Dune");
		assert.deepEqual(calls, Array(failures + 1).fill(["b1", 2]), `after ${failures} failures`);
	}
	const { fn, calls } = flaky(9, "Dune");
	await assert.rejects(withRetry(fn)(), /failure 3/);
	assert.equal(calls.length, 3);
});

test("a failure is a failure, whatever it looks like", async () => {
	for (const reason of ["busy", undefined, { code: 503 }]) {
		let calls = 0;
		const count = withRetry(async () => {
			if (++calls < 3) throw reason;
			return 12;
		});
		assert.equal(await count(), 12, `the promise was rejected with ${JSON.stringify(reason)}`);
	}
	const refused = withRetry(() => Promise.reject("busy"));
	await assert.rejects(refused(), (err) => err === "busy", 'the third call was rejected with "busy", and the caller got something else');
	let calls = 0;
	const early = withRetry((id: string): Promise<string> => {
		if (++calls < 3) throw new Error("no connection");
		return Promise.resolve(id);
	});
	assert.equal(await early("b1"), "b1", "the function threw before there was a promise");
});

test("an answer of nothing is an answer", async () => {
	for (const nothing of [undefined, null, 0, "", false]) {
		const { fn, calls } = flaky(0, nothing);
		assert.equal(await withRetry(fn)(), nothing);
		assert.equal(calls.length, 1, `the answer was ${JSON.stringify(nothing)}`);
	}
});

test("every call has three tries of its own", async () => {
	const failed = new Set<string>();
	const twice = withRetry(async (id: string) => {
		for (const key of [`${id} 1`, `${id} 2`]) {
			if (failed.has(key)) continue;
			failed.add(key);
			throw new Error(key);
		}
		return id;
	});
	assert.deepEqual(await Promise.all([twice("a"), twice("b"), twice("c")]), ["a", "b", "c"]);
	assert.equal(await twice("d"), "d");
});

test("the function gets the object that it was called on", async () => {
	class Shelf {
		books = 12;
		tries = 0;
		async count(more: number): Promise<number> {
			if (++this.tries < 3) throw new Error("busy");
			return this.books + more;
		}
	}
	const shelf = new Shelf();
	shelf.count = withRetry(shelf.count);
	assert.equal(await shelf.count(1), 13);
});

test("the fields are there, and the function itself stays as it was", async () => {
	const { fn, calls } = flaky(9, "Dune");
	const findBook = Object.assign(fn, { table: "books", shelves: 40 });
	const find: { (id: string): Promise<string>; table?: string; shelves?: number } = withRetry(findBook);
	assert.deepEqual([find.table, find.shelves], ["books", 40]);
	await assert.rejects(find("b1"));
	await assert.rejects(findBook("b1"), /failure 4/);
	assert.equal(calls.length, 4, "somebody who calls findBook gets one try, as before");
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, { why: "every caller in the library trusts this type", allow: { cast: "withRetry" } }));
