import assert from "node:assert/strict";
import { test } from "node:test";
import { allItems, type Page } from "./paginate.ts";

function api(pages: number): { fetchPage: (cursor: string | null) => Promise<Page<string>>; requests: () => number } {
	let requests = 0;
	return {
		fetchPage: async (cursor) => {
			requests++;
			const n = cursor === null ? 0 : Number(cursor);
			return { items: [`in_${n}a`, `in_${n}b`], nextCursor: n + 1 < pages ? String(n + 1) : null };
		},
		requests: () => requests,
	};
}

test("every item on every page is yielded in order", async () => {
	const { fetchPage } = api(3);
	assert.deepEqual(await Array.fromAsync(allItems(fetchPage)), ["in_0a", "in_0b", "in_1a", "in_1b", "in_2a", "in_2b"]);
});

test("stopping early fetches no more pages", async () => {
	const { fetchPage, requests } = api(1000);
	for await (const id of allItems(fetchPage)) {
		if (id === "in_1a") break;
	}
	assert.equal(requests(), 2, `made ${requests()} requests to find an item on page 2`);
});
