import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { loadPrices } from "./code.ts";

test("a timer that is long due does not run during the parse", async (t) => {
	const path = join(await mkdtemp(join(tmpdir(), "prices-")), "prices.json");
	await writeFile(path, JSON.stringify([{ flight: "LX1", cents: 9900 }]));
	const parse = JSON.parse;
	let timerRan = false;
	t.mock.method(JSON, "parse", (text: string) => {
		setTimeout(() => {
			timerRan = true;
		}, 1);
		const end = performance.now() + 50;
		while (performance.now() < end);
		return parse(text) as unknown;
	});
	assert.equal((await loadPrices(path)).get("LX1"), 9900);
	assert.equal(timerRan, false);
});
