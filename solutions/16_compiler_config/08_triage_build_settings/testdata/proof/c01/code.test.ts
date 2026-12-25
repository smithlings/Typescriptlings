import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { welcomePage } from "./code.ts";

const want = "<h1>Welcome to the stars</h1>\n";

test("every visitor gets the page", async () => {
	for (const page of [welcomePage(), welcomePage()]) assert.equal(await page.text(), want);
});

test("the working directory makes no difference", () => {
	const file = JSON.stringify(new URL("./code.ts", import.meta.url).href);
	const script = `import(${file}).then(async (m) => process.stdout.write(await m.welcomePage().text()))`;
	assert.equal(execFileSync(process.execPath, ["-e", script], { cwd: tmpdir(), encoding: "utf8" }), want);
});
