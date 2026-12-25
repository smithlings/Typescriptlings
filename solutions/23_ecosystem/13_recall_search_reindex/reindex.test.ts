import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { MAX_OPEN, type Push, reindexApp } from "./reindex.ts";

/** A search service that refuses a push while MAX_OPEN others are open. */
function searchService(): { push: Push; pushed: string[]; refused: string[]; peak: () => number } {
	let open = 0;
	let peak = 0;
	const pushed: string[] = [];
	const refused: string[] = [];
	const push: Push = async (id) => {
		if (open >= MAX_OPEN) {
			refused.push(id);
			throw new Error("429 Too Many Requests");
		}
		open++;
		peak = Math.max(peak, open);
		await setImmediate();
		await setImmediate();
		open--;
		pushed.push(id);
	};
	return { push, pushed, refused, peak: () => peak };
}

async function reindex(push: Push, ids: string[]): Promise<Response> {
	return reindexApp(push).request("/reindex", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ ids }),
	});
}

const docs = (n: number): string[] => Array.from({ length: n }, (_, i) => `help-${i + 1}`);

test("a handful of documents is indexed", async () => {
	const service = searchService();
	const res = await reindex(service.push, docs(3));
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { indexed: 3 });
	assert.deepEqual(service.pushed.toSorted(), docs(3).toSorted());
});

test("forty documents are all indexed without a single 429", async () => {
	const service = searchService();
	const res = await reindex(service.push, docs(40));
	assert.equal(
		service.refused.length,
		0,
		`the search service refused ${service.refused.length} of 40 pushes; up to ${service.peak() + service.refused.length} were open at once`,
	);
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { indexed: 40 });
	assert.equal(service.pushed.length, 40);
});

test("the reindex still uses every slot the search service allows", async () => {
	const service = searchService();
	await reindex(service.push, docs(20));
	assert.equal(service.peak(), MAX_OPEN, `at most ${service.peak()} pushes were open at once, want ${MAX_OPEN}`);
});

test("a document that fails on its own is reported by id", async () => {
	const service = searchService();
	const push: Push = async (id) => {
		if (id === "help-2") throw new Error("400 Bad Request");
		await service.push(id);
	};
	const res = await reindex(push, docs(6));
	assert.equal(res.status, 502);
	assert.deepEqual(await res.json(), { indexed: 5, failed: ["help-2"] });
});

test("an empty list indexes nothing", async () => {
	const res = await reindex(searchService().push, []);
	assert.equal(res.status, 200);
	assert.deepEqual(await res.json(), { indexed: 0 });
});

test("one slow document does not hold up the rest", async () => {
	const service = searchService();
	let release = (): void => {};
	const slow = new Promise<void>((resolve) => {
		release = resolve;
	});
	const push: Push = async (id) => {
		if (id === "help-1") await slow;
		await service.push(id);
	};
	const done = reindex(push, docs(20));
	for (let i = 0; i < 200 && service.pushed.length < 19; i++) await setImmediate();
	const whileSlow = service.pushed.length;
	release();
	const res = await done;
	assert.equal(whileSlow, 19, `while help-1 was slow, only ${whileSlow} of the other 19 documents were pushed`);
	assert.deepEqual(await res.json(), { indexed: 20 });
});
