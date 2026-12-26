import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { writeLabels } from "./code.ts";

test("the labels are written when the function returns", async () => {
	const dir = await mkdtemp(join(tmpdir(), "labels-"));
	await writeFile(join(dir, "readers.csv"), "Ana Lind;Mill Lane 2;York\n\nBo Ek;Quay 9;Hull\n");
	assert.equal(writeLabels(join(dir, "readers.csv"), join(dir, "out.txt")), 2);
	assert.equal(await readFile(join(dir, "out.txt"), "utf8"), "Ana Lind\nMill Lane 2\nYork\n\nBo Ek\nQuay 9\nHull\n");
});
