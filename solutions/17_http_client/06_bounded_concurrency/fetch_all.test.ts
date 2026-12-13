import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchAll } from "./fetch_all.ts";

/** A fake fetch that holds every request until the test answers it, and counts how many are open. */
function heldFetch(): { fetch: (url: string) => Promise<Response>; open: Map<string, (body: string) => void>; maxOpen: () => number } {
	const open = new Map<string, (body: string) => void>();
	let max = 0;
	return {
		open,
		maxOpen: () => max,
		fetch: (url) =>
			new Promise((resolve) => {
				open.set(url, (body) => {
					open.delete(url);
					resolve(new Response(body));
				});
				max = Math.max(max, open.size);
			}),
	};
}

const tick = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

test("no more than limit requests are open at once, and results keep input order", async () => {
	const fake = heldFetch();
	const urls = ["/p/1", "/p/2", "/p/3", "/p/4", "/p/5"];
	const all = fetchAll(urls, 2, fake.fetch);
	while (fake.open.size > 0 || fake.maxOpen() === 0) {
		await tick();
		const last = [...fake.open.keys()].at(-1);
		if (last !== undefined) fake.open.get(last)?.(`page ${last}`);
	}
	assert.deepEqual(
		await all,
		urls.map((u) => `page ${u}`),
	);
	assert.equal(fake.maxOpen(), 2, `${fake.maxOpen()} requests were open at once, limit was 2`);
});

test("a limit below 1 is refused", async () => {
	await assert.rejects(fetchAll(["/p/1"], 0), RangeError);
});
