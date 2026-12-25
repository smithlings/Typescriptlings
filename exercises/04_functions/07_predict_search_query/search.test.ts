import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import { readSearch } from "./search.ts";

test("the web page leaves out what nobody filled in", () => {
	assert.deepEqual(readSearch({ town: "Riva" }), { page: 1, order: "price", filters: { town: "Riva" } });
	assert.deepEqual(readSearch({}), { page: 1, order: "price", filters: {} });
});

test("the app sends null for what nobody filled in", () => {
	const read = (text: string) => readSearch(JSON.parse(text));
	assert.deepEqual(read('{"page":null,"sort":null,"town":"Riva","dogs":true}'), {
		page: 1,
		order: "price",
		filters: { town: "Riva", dogs: true },
	});
	assert.deepEqual(read('{"page":3,"sort":"size","town":null,"dogs":null}'), {
		page: 3,
		order: "size",
		filters: { town: null, dogs: null },
	});
});

test("a filter that the app got later is kept", () => {
	assert.deepEqual(readSearch(JSON.parse('{"page":null,"pool":true}')).filters, { pool: true });
});

test("what somebody chose wins", () => {
	assert.deepEqual(readSearch({ page: 2, sort: "size", dogs: false }), { page: 2, order: "size", filters: { dogs: false } });
	assert.equal(readSearch({ page: 0 }).page, 0, "page 0 is the page with the map");
});

test("the query stays as it was", () => {
	const query = { page: 2, sort: "size", town: "Riva" };
	readSearch(query);
	assert.deepEqual(query, { page: 2, sort: "size", town: "Riva" });
});

test("the type knows what the app sends", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: 'import { readSearch } from "./search.ts";\nreadSearch({ page: null, sort: null, town: "Riva", dogs: null });' },
		{ accepts: 'import { readSearch } from "./search.ts";\nexport const n: number = readSearch({ town: "Riva" }).page;' },
		{ accepts: 'import { readSearch } from "./search.ts";\nreadSearch({ town: null });' },
		{ accepts: 'import { readSearch } from "./search.ts";\nexport const at: string | null | undefined = readSearch({}).filters.town;' },
		{
			refuses:
				'import { readSearch } from "./search.ts";\nexport const place: string | undefined = readSearch({ town: null }).filters.town;',
			at: "place",
			why: "This town is null, and the code that searches has to know that it can be.",
		},
		{ refuses: 'import { readSearch } from "./search.ts";\nreadSearch({ page: "2" });', at: 'page: "2"' },
		{ refuses: 'import { readSearch } from "./search.ts";\nreadSearch({ town: 7 });', at: "town: 7" },
	]));
