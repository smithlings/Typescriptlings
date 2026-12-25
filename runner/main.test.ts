// Starts the program as a learner does, and looks at what a person or a script gets.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { REPO } from "./paths.ts";
import { notReady, progress, sayIfSlow } from "./start.ts";

const tmp = await mkdtemp(join(tmpdir(), "typescriptlings-main-"));
after(() => rm(tmp, { recursive: true, force: true }));

const TEST = 'import { test } from "node:test";\nimport { n } from "./a.ts";\n';
const FILES = {
	"exercises/01_x/01_done/a.ts": "export const n = 1;\n",
	"exercises/01_x/01_done/a.test.ts": `${TEST}test("one", () => void n);\n`,
	"exercises/01_x/02_fails/a.ts": "// I AM NOT DONE\n\nexport const n = 1;\n",
	"exercises/01_x/02_fails/a.test.ts": `${TEST}test("two", () => { if (n === 1) throw new Error("one is not two"); });\n`,
	"exercises/01_x/03_types/a.ts": '// I AM NOT DONE\n\nexport const n: number = "one";\n',
	"exercises/01_x/03_types/a.test.ts": `${TEST}test("three", () => void n);\n`,
};

/** A small repo with this runner. */
async function repo(name: string, installed: boolean): Promise<string> {
	const root = join(tmp, name);
	await cp(import.meta.dirname, join(root, "runner"), { recursive: true });
	for (const f of ["package.json", "tsconfig.json"]) await cp(join(REPO, f), join(root, f));
	for (const [f, text] of Object.entries(FILES)) {
		await mkdir(join(root, f, ".."), { recursive: true });
		await writeFile(join(root, f), text);
	}
	if (installed) await symlink(join(REPO, "node_modules"), join(root, "node_modules"), "junction");
	return root;
}

const course = await repo("course", true);
const bare = await repo("bare", false);

function run(cwd: string, args: string, more: Record<string, string> = {}) {
	const { NODE_TEST_CONTEXT: _, NO_COLOR: _no, FORCE_COLOR: _force, TYPESCRIPTLINGS_TIMEOUT: _timeout, ...env } = process.env;
	const all = [join(cwd, "runner", "main.ts"), ...args.split(" ").filter((a) => a !== "")];
	const r = spawnSync(process.execPath, all, { cwd: tmp, env: { ...env, ...more }, input: "", encoding: "utf8" });
	// On a slow machine the line about a long run may come. It is tested below.
	return { code: r.status, stdout: r.stdout, stderr: r.stderr.replaceAll(/^Still type-checking.*\n/gm, "") };
}

const USAGE = "usage: npm run <command>";
for (const [name, args, code, stdout, stderr, env] of [
	["no command", "", 0, USAGE, ""],
	["help", "help", 0, USAGE, ""],
	["--help", "--help", 0, USAGE, ""],
	["help for authors", "help authors", 0, "verify shipped", ""],
	["-h after a command", "run -h", 0, USAGE, ""],
	["help of setup", "setup --help", 0, "usage: npm run setup -- <pack>", ""],
	["a wrong command", "wacht", 2, "", 'no command "wacht"'],
	["a wrong mode", "verify nonsense", 2, "", 'no command "verify nonsense"'],
	["a wrong name", "run nowhere", 1, "", 'no exercise is called "nowhere"'],
	["a timeout with a unit", "list", 1, "", 'TYPESCRIPTLINGS_TIMEOUT is "5m"', { TYPESCRIPTLINGS_TIMEOUT: "5m" }],
	["an exercise that fails", "run 02_fails", 1, "one is not two", ""],
	["an exercise with a type error", "run 03_types", 1, "TS2322", ""],
	["the two dashes without npm", "run -- 01_done", 0, "✓ 01_x/01_done", ""],
	["an exercise that passes", "run 01_done", 0, "✓ 01_x/01_done", "", { TYPESCRIPTLINGS_TIMEOUT: "90" }],
] as const) {
	test(name, () => {
		const got = run(course, args, env);
		assert.equal(got.code, code, `exit code of ${args}\n${got.stdout}${got.stderr}`);
		for (const [stream, part] of [
			["stdout", stdout],
			["stderr", stderr],
		] as const) {
			if (part === "") assert.equal(got[stream], "", stream);
			else assert.ok(got[stream].includes(part), `${stream} has no "${part}":\n${got[stream]}`);
		}
		assert.ok(!`${got.stdout}${got.stderr}`.includes("\u001b"), "there are colour codes in a pipe");
	});
}

test("a program in the learner's own folder is not called type-checked, because it is not", async () => {
	const root = await repo("own", true);
	const dir = join(root, "exercises/01_x/01_done");
	await writeFile(join(dir, "BRIEF.md"), "Done when: it works.\n");
	await writeFile(join(dir, "WHERE"), "// I AM NOT DONE\n");
	assert.match(run(root, "run 01_done").stdout, /^✓ 01_x\/01_done passes its tests\.$/m);
	await writeFile(join(dir, "a.ts"), "export const n = 1;\nthrow new Error();\n");
	assert.match(run(root, "run 01_done").stdout, /^✗ 01_x\/01_done: a test failed:$/m);
});

test("the errors of tsc have colours where the rest has them", () => {
	assert.ok(run(course, "run 03_types", { FORCE_COLOR: "1" }).stdout.includes("\u001b[91merror"));
});

test("without npm install, every command but help says what to do", () => {
	for (const args of ["watch", "list", "run 01_done", "verify"]) {
		const { code, stdout, stderr } = run(bare, args);
		assert.deepEqual([code, stdout], [1, ""], args);
		assert.match(stderr, /not installed\. Go to the typescriptlings folder.* run: npm install\n$/, args);
	}
	assert.equal(run(bare, "help").code, 0);
});

test("an older Node is named", () => {
	assert.equal(notReady("24.21.0", undefined), "This needs Node 26 or later, and this is 24.21.0.");
	for (const good of ["26.0.0", "27.1.0"]) assert.equal(notReady(good, undefined), undefined, good);
});

test("the commands for authors stand apart from those for learners", () => {
	const learners = run(course, "help").stdout;
	assert.doesNotMatch(learners, /verify|render/);
	for (const command of ["watch", "list", "run", "hint", "drill", "help -- authors"])
		assert.ok(learners.includes(`  ${command} `), command);
});

test("list tests only what has no marker, and says so when there is much to test", async () => {
	const root = await repo("list", true);
	const add = async (name: string, files: Record<string, string>): Promise<void> => {
		for (const [f, text] of Object.entries(files)) {
			await mkdir(join(root, "exercises", name, f, ".."), { recursive: true });
			await writeFile(join(root, "exercises", name, f), text);
		}
	};
	const ran = `import { writeFileSync } from "node:fs";\nimport { test } from "node:test";\ntest("t", () => writeFileSync("ran", ""));\n`;
	const marked = { "a.ts": "// I AM NOT DONE\n\nexport {};\n", "a.test.ts": ran };
	const question = "# Predict\n\n## What?\n\n## Ready? Write yes below once your answers are final.\n";
	await add("01_x/04_passes", marked);
	await add("01_x/05_predict", { ...marked, "PREDICT.md": question });
	await add("01_x/06_stages", { ...marked, "a.stage2.test.ts": `// Stage 2: more.\n${ran}` });
	await mkdir(join(root, ".typescriptlings/stages/01_x/06_stages/stage1"), { recursive: true });
	await writeFile(join(root, ".typescriptlings/stages/01_x/06_stages/stage1/a.ts"), "export {};\n");
	const first = run(root, "list");
	assert.equal(
		first.stdout,
		`done     01_x/01_done
todo     01_x/02_fails
todo     01_x/03_types
todo     01_x/04_passes
predict  01_x/05_predict
stage 2/2  01_x/06_stages

1/6 done
`,
	);
	assert.equal(first.stderr, "", "one test takes a moment");
	for (const name of ["04_passes", "05_predict", "06_stages"])
		assert.ok(!existsSync(join(root, "exercises/01_x", name, "ran")), `${name} was tested`);
	assert.match(run(root, "run 04_passes").stdout, /Delete the "\/\/ I AM NOT DONE" line/, "run still tests it");

	// Without the marker the tests decide, also when they fail.
	for (const [f, text] of Object.entries(FILES)) await writeFile(join(root, f), text.replace("// I AM NOT DONE\n\n", ""));
	await add("01_x/04_passes", { "a.ts": "export {};\n" });
	await add("01_x/07_more", { "a.test.ts": ran });
	const second = run(root, "list");
	assert.match(second.stdout, /done {5}01_x\/01_done\ntodo {5}01_x\/02_fails\ntodo {5}01_x\/03_types\ndone {5}01_x\/04_passes\n/);
	assert.match(second.stdout, /\n3\/7 done\n$/);
	assert.equal(second.stderr, 'Testing the 5 exercises without the line "// I AM NOT DONE". This can take some minutes.\n');
});

for (const command of ["list", "verify"])
	test(`${command} that is stopped names only what it has checked`, {
		skip: process.platform === "win32" && "Windows cannot send SIGINT to one program, only end it",
	}, async () => {
		const root = await repo(`stopped-${command}`, true);
		const slow = join(root, "exercises/01_x/04_slow");
		await mkdir(slow);
		await writeFile(
			join(slow, "a.test.ts"),
			`import { writeFileSync } from "node:fs";\nimport { test } from "node:test";\ntest("slow", async () => {\n\twriteFileSync("began", "");\n\tawait new Promise((r) => setTimeout(r, 50_000));\n});\n`,
		);
		const { NODE_TEST_CONTEXT: _, FORCE_COLOR: _force, ...env } = process.env;
		const child = spawn(process.execPath, ["runner/main.ts", command], { cwd: root, env, stdio: ["ignore", "pipe", "ignore"] });
		const closed = once(child, "exit");
		let out = "";
		child.stdout.setEncoding("utf8").on("data", (part: string) => (out += part));
		const began = Date.now();
		while (!existsSync(join(slow, "began"))) {
			assert.ok(Date.now() - began < 60_000, "the slow test did not begin");
			await pause(20);
		}
		child.kill("SIGINT");
		assert.deepEqual(await closed, [130, null]);
		assert.match(out, /\nStopped\. \d of [24] exercises were checked, and \d of those are done\.\n$/);
		assert.doesNotMatch(out, /04_slow/, "it was not checked, so nothing can be said about it");
	});

test("the progress is one line in a terminal, and nothing elsewhere", () => {
	let screen = "";
	const out = (isTTY: boolean) => ({
		isTTY,
		write(text: string) {
			screen += text;
			return true;
		},
	});
	const line = progress(12, "Checked", out(true));
	line.at(12);
	line.at(3);
	line.end();
	const [first, second, blank] = ["Checked 12 of 12. Ctrl+C to quit.", "Checked 3 of 12. Ctrl+C to quit. ", " ".repeat(32)];
	assert.equal(screen, `\r${first}\r${second}\r${blank}\r`);
	screen = "";
	const none = progress(12, "Checked", out(false));
	none.at(1);
	none.end();
	assert.equal(screen, "");
});

test("a long run prints one line, and a short one none", async (t) => {
	const said = t.mock.method(console, "error", () => undefined);
	assert.equal(await sayIfSlow(async () => "short", "still", 20), "short");
	await pause(60);
	assert.equal(said.mock.callCount(), 0, "the work was over before");
	await sayIfSlow(() => pause(200), "still", 20);
	assert.deepEqual(
		said.mock.calls.map((c) => c.arguments),
		[["still"]],
	);
});
