import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { outputPath, renderPage } from "./pages.ts";

const PAGE = "<main><h1>Welcome, Ada</h1></main>";

// The folder a user is in when they start the program.
let home: string;
before(() => {
	home = realpathSync(mkdtempSync(join(tmpdir(), "typescriptlings-home-")));
});
after(() => rmSync(home, { recursive: true, force: true }));

/** Evaluates call in a new process that was started from the user's folder. */
function fromHome(call: string): string {
	const url = new URL("./pages.ts", import.meta.url).href;
	const code = `import { outputPath, renderPage } from ${JSON.stringify(url)}; process.stdout.write(${call});`;
	try {
		return execFileSync(process.execPath, ["--input-type=module", "-e", code], { cwd: home, encoding: "utf8", stdio: "pipe" });
	} catch (err) {
		const text = String((err as { stderr?: unknown }).stderr ?? err);
		assert.fail(`started from ${home}, ${call} failed: ${/^\w*Error.*$/m.exec(text)?.[0] ?? text}`);
	}
}

test("a page is a template inside the layout", () => {
	assert.equal(renderPage("welcome", "Ada"), PAGE);
});

test("the templates are found when the program starts in another folder", () => {
	assert.equal(fromHome('renderPage("welcome", "Ada")'), PAGE);
});

test("a file name the user typed is in the user's folder", () => {
	assert.equal(
		fromHome('outputPath("welcome.html")'),
		join(home, "welcome.html"),
		"the user would not find the file where they asked for it",
	);
	assert.equal(outputPath(join(home, "out", "a.html")), join(home, "out", "a.html"), "an absolute name says exactly where the file goes");
});
