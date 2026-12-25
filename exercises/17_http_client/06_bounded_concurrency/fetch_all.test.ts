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
	const asked: string[] = [];
	const all = fetchAll(urls, 2, (url) => {
		asked.push(url);
		return fake.fetch(url);
	});
	let settled = false;
	const settle = (): void => {
		settled = true;
	};
	all.then(settle, settle);
	for (let i = 0; !settled; i++) {
		assert.ok(i < 100, `fetchAll is still waiting, but no request is; it asked for ${asked.length} of ${urls.length} pages`);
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

test("the next request starts as soon as one finishes, even while another is slow", async () => {
	const fake = heldFetch();
	const all = fetchAll(["/slow", "/p/2", "/p/3"], 2, fake.fetch);
	await tick();
	fake.open.get("/p/2")?.("page 2");
	for (let i = 0; i < 10; i++) await tick();
	const open = [...fake.open.keys()];
	for (let i = 0; i < 10; i++) {
		for (const [url, answer] of [...fake.open]) answer(`page ${url}`);
		await tick();
	}
	await all;
	assert.deepEqual(open, ["/slow", "/p/3"], "/p/2 had finished and /slow had not; these requests were open, with a limit of 2");
});

test("a response that is not OK rejects instead of being returned as a page", async () => {
	const answers = async (url: string): Promise<Response> => new Response(`<h1>${url}</h1>`, { status: url === "/p/2" ? 500 : 200 });
	const outcome = await fetchAll(["/p/1", "/p/2", "/p/3"], 2, answers).then(
		(pages) => `resolved with ${JSON.stringify(pages)}`,
		() => "rejected",
	);
	assert.equal(outcome, "rejected", `/p/2 answered 500, and fetchAll ${outcome}`);
});

test("a limit below 1 is refused", async () => {
	await assert.rejects(fetchAll(["/p/1"], 0), RangeError);
});
