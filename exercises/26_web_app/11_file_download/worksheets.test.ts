import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { runInNewContext } from "node:vm";
import { createApp, worksheetPath } from "./worksheets.ts";

const root = await mkdtemp(join(tmpdir(), "worksheets-"));
after(() => rm(root, { recursive: true, force: true }));

const WORKSHEETS = [
	"fractions.txt",
	"year-7/algebra.txt",
	"Brüche 2.0.txt",
	"well... what is x.txt",
	"..old/_1.txt",
	"100% (a & b)!.txt",
	...(process.platform === "win32" ? [] : ["two\nlines.txt"]), // Windows has no such names
	`${"long".repeat(36)}.txt`,
];
const PRIVATE = ["passwords.txt", "worksheets-answers/fractions.txt"];
for (const file of [...WORKSHEETS.map((name) => `worksheets/${name}`), ...PRIVATE]) {
	await mkdir(dirname(join(root, file)), { recursive: true });
	await writeFile(join(root, file), `this is ${file}`);
}

const app = createApp(join(root, "worksheets"));
/** The slashes in name become %2F, or the URL parser would resolve ".." before anything is sent. */
const get = async (name: string): Promise<Response> => app.request(`/worksheets/${encodeURIComponent(name)}`);

test("a path that leads out of the folder gets 404", async () => {
	const names = [
		"../passwords.txt",
		"year-7/../../passwords.txt",
		"....//passwords.txt",
		"../worksheets-answers/fractions.txt",
		join(root, "passwords.txt"),
	];
	const problems: string[] = [];
	for (const name of names) {
		const res = await get(name);
		if (res.status !== 404) problems.push(`${name.replace(root, "/srv")} gets ${res.status} and "${await res.text()}"`);
	}
	if (problems.length > 0) assert.fail(`everybody can read private files:\n${problems.join("\n")}`);
});

test("a name is answered at once", () => {
	const slow: string[] = [];
	const names = [`${"a".repeat(60)}!`, "a".repeat(2000), `${"a".repeat(2000)}!`, `${"a/".repeat(1000)}!`, `${"a ".repeat(1000)}!`];
	for (const name of names) {
		try {
			// The only way to stop a function that never comes back.
			runInNewContext("find()", { find: () => [worksheetPath(root, name), get(name)] }, { timeout: 1000 });
		} catch (err) {
			if ((err as NodeJS.ErrnoException).code !== "ERR_SCRIPT_EXECUTION_TIMEOUT") throw err;
			slow.push(`${name.slice(0, 6)}...${name.slice(-3)} (${name.length} characters)`);
		}
	}
	assert.deepEqual(slow, [], "for these names the server was still busy after a second, and answered nobody else");
});

test("every worksheet is sent, whatever its name", async () => {
	for (const name of WORKSHEETS) {
		const res = await get(name);
		assert.equal(res.status, 200, `${JSON.stringify(name)} is a file in the folder, and gets ${res.status}`);
		assert.equal(await res.text(), `this is worksheets/${name}`);
	}
});

test("what is not a worksheet gets 404", async () => {
	for (const name of ["nothing.txt", "year-7", "fractions.txt/more", "a".repeat(2000), "a\0b"])
		assert.equal((await get(name)).status, 404, name.slice(0, 20));
});
