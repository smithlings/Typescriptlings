import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

// The SHA-256 of the sorted lines joined by "\n".
const WANT = "5906b5c664f1d69ecd0670db54516eb91ee1d0d47384cd3e920adb93e7b46675";

test("ANSWER lists every function the change reaches", () => {
	const lines = readFileSync(new URL("./ANSWER", import.meta.url), "utf8")
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line !== "");
	assert.ok(lines.length > 0, "ANSWER is empty: list the functions as file:function, one per line");
	for (const line of lines) {
		const [file = "", name = ""] = line.split(":");
		assert.match(line, /^[a-z_]+\.ts:[A-Za-z]+$/, `"${line}" is not in the form file.ts:function`);
		const path = new URL(`./testdata/shop/${file}`, import.meta.url);
		assert.ok(existsSync(path), `"${line}": no file ${file} in testdata/shop`);
		assert.ok(readFileSync(path, "utf8").includes(`function ${name}(`), `"${line}": ${file} has no function ${name}`);
	}
	assert.deepEqual(lines, [...lines].sort(), "ANSWER is not sorted");
	const hash = createHash("sha256").update(lines.join("\n")).digest("hex");
	assert.equal(
		hash,
		WANT,
		`ANSWER lists ${lines.length} functions and is not the right set. Check calls through another name, through a namespace or a dynamic import, calls where the function is passed rather than called, and names that only look the same`,
	);
});
