import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

/** Serves two visitors in a process of its own while the statistics server is down. */
function visit(count: string) {
	const script = `
		import { setTimeout } from "node:timers/promises";
		import { picturePage } from ${JSON.stringify(new URL("code.ts", import.meta.url).href)};
		const load = async (id) => "page " + id;
		const send = async () => { await null; throw new Error("the statistics server is down"); };
		for (const id of ["a", "b"]) {
			console.log(await picturePage(id, load, ${count}));
			await setTimeout(10);
		}`;
	const { status, stdout } = spawnSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8" });
	return { status, pages: stdout.trim().split("\n") };
}

test("count catches its own failure: everybody gets the page", () => {
	assert.deepEqual(visit("() => send().catch(() => {})"), { status: 0, pages: ["page a", "page b"] });
});

test("count rejects: the process ends, and the next visitor gets nothing", () => {
	assert.deepEqual(visit("send"), { status: 1, pages: ["page a"] });
});
