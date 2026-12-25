// The packs: names, a pack that is off or on, a service that does not answer, the
// questions of a setup, and the commands of the pack postgres. No test needs Postgres.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { chmod, cp, mkdir, mkdtemp, readdir, readFile, realpath, rename, rm, stat, symlink, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { PassThrough } from "node:stream";
import { after, type TestContext, test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { line } from "./command.ts";
import { answers } from "./ours.ts";
import type { Pack } from "./pack.ts";
import { REPO } from "./paths.ts";
import { freePort, isFree, shortenErrors } from "./postgres.ts";
import { type Input, linesFrom, NoAnswer, type Step, Stopped, Walk } from "./walk.ts";

const tmp = await mkdtemp(join(tmpdir(), "typescriptlings-extras-"));
after(() => rm(tmp, { recursive: true, force: true }));

const PATH = process.env.PATH;
const PASSES = 'import { test } from "node:test";\ntest("t", () => {});\n';
const DEMO = {
	"exercises/01_x/01_y/y.test.ts": PASSES,
	// Its service is missing as long as the file missing.txt says so.
	"runner/packs.ts": `import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Pack } from "./pack.ts";
import { REPO } from "./paths.ts";
export const packs: readonly Pack[] = [{
	name: "demo", teaches: "a", needs: "b", download: "c",
	async setup(w) { w.of = 1; await w.yes("Set it up?"); },
	async remove(w) { await w.yes("Remove it?"); w.say("removed"); },
	missing: () => readFile(join(REPO, "missing.txt"), "utf8").catch(() => undefined),
}];
`,
	"extras/demo/tsconfig.json": '{ "extends": "../../tsconfig.json", "include": ["."] }\n',
	"extras/demo/node_modules/zed/package.json": '{ "name": "zed", "type": "module", "exports": "./zed.js" }\n',
	"extras/demo/node_modules/zed/zed.js": "export const one = 1;\n",
	"extras/demo/node_modules/zed/zed.d.ts": "export declare const one: number;\n",
	"extras/demo/_kit/kit.ts": 'export { one as want } from "zed";\n',
	"extras/demo/exercises/01_z/z.ts": "// I AM NOT DONE\n\nexport const z: number = 0;\n",
	"extras/demo/solutions/01_z/z.ts": "export const z: number = 1;\n",
	"extras/demo/solutions/01_z/HINTS.md": "## One\nsee 01_z and 01_x/01_y\n\n## Two\ntext\n",
	"extras/demo/solutions/01_z/wrong/two/z.ts": "// Wrong: two\n// Caught by: z is one\nexport const z: number = 2;\n",
	"extras/demo/solutions/01_z/testdata/sound/sum/z.ts": "// Sound: a sum\nexport const z: number = 0 + 1;\n",
	...Object.fromEntries(
		["exercises", "solutions"].map((tree) => [
			`extras/demo/${tree}/01_z/z.test.ts`,
			`import assert from "node:assert/strict";
import { test } from "node:test";
import { want } from "../../_kit/kit.ts";
import { z } from "./z.ts";
test("z is one", () => assert.equal(z, want));
`,
		]),
	),
};

interface Copy {
	root: string;
	run(...args: string[]): { out: string; err: string; code: number | null };
	write(files: Record<string, string>): Promise<void>;
	/** A module of the copy, which works in the folder of the copy. */
	module<T>(name: string): Promise<T>;
}

/** A small repo with this runner, and by default with one exercise in the core and one in a pack called demo, which is off. */
async function repo(name: string, files: Record<string, string> = DEMO): Promise<Copy> {
	const root = join(tmp, name);
	const write = async (all: Record<string, string>): Promise<void> => {
		for (const [f, text] of Object.entries(all)) {
			await mkdir(join(root, f, ".."), { recursive: true });
			await writeFile(join(root, f), text);
		}
	};
	await cp(import.meta.dirname, join(root, "runner"), { recursive: true });
	for (const f of ["package.json", "tsconfig.json"]) await cp(join(REPO, f), join(root, f));
	await mkdir(join(root, "node_modules"));
	for (const d of ["typescript", "@types"]) await symlink(join(REPO, "node_modules", d), join(root, "node_modules", d), "junction");
	await write(files);
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	return {
		root,
		write,
		run(...args) {
			const r = spawnSync(process.execPath, ["runner/main.ts", ...args], { cwd: root, env, input: "", encoding: "utf8" });
			return { out: r.stdout, err: r.stderr, code: r.status };
		},
		module: (name) => import(pathToFileURL(join(root, "runner", name)).href),
	};
}

const ON = { ".typescriptlings/extras/demo/on": "today\n" };

test("a name belongs to a pack when it starts with one", async () => {
	const { packOf } = await (await repo("names")).module<typeof import("./extras.ts")>("extras.ts");
	const cases = {
		demo: "",
		"demo/01_z": "01_z",
		"extras/demo/exercises/01_z/": "01_z",
		"extras\\demo\\exercises\\01_z": "01_z",
		"extras/demo/": "",
		"extras/demo/exercises/": "",
		"./extras": undefined,
		"01_x/01_y": undefined,
		demolition: undefined,
		"": undefined,
	};
	for (const [part, rest] of Object.entries(cases)) assert.equal(packOf(part)?.rest, rest, part);
});

test("nobody sees a pack that is off, and the core counts the same when it is on", async () => {
	const { run, write, root } = await repo("off");
	const off = run("list").out;
	assert.match(off, /\n1\/1 done\n$/);
	assert.doesNotMatch(off, /demo/);
	assert.match(run("watch").out, /All 1 exercises done\.\n$/);
	assert.match(run("run", "01_z").err, /no exercise is called "01_z"/);
	for (const args of [
		["run", "demo/01_z"],
		["hint", "demo/01_z"],
		["watch", "demo"],
		["list", "demo"],
	]) {
		const { out, err, code } = run(...args);
		assert.deepEqual([out, code], ["", 1], args.join(" "));
		assert.match(err, /the pack demo is off\. To set it up: npm run setup -- demo/);
	}
	assert.match(run("extras").out, /\ndemo: off\n[\s\S]* {2}Set it up: npm run setup -- demo\n/);

	await write(ON);
	const on = run("list").out;
	assert.ok(on.startsWith(off), `the core comes first, as before:\n${on}`);
	assert.match(on, /\nExtra pack demo\n[\s\S]*demo\/01_z\n\n0\/1 done\n$/);
	assert.match(run("list", "demo").out, /^\S+ +demo\/01_z\n\n0\/1 done\n$/);
	for (const name of ["demo/01_z", "01_z"]) assert.match(run("run", name).out, /✗ demo\/01_z .*[\s\S]*hint -- demo\/01_z \(0 of 2 shown\)/);
	assert.match(run("run", "demo").err, /which exercise of the pack\?/);
	assert.match(run("hint", "01_z").out, /Hint 1 of 2/);
	assert.match(run("hint", "demo/01").out, /The reference answer is in extras\/demo\/solutions\/01_z\/\./);
	assert.ok(existsSync(join(root, ".typescriptlings/extras/demo/hints/01_z")), "the progress in a pack is kept apart");
	assert.match(
		run("watch").out,
		/All 1 exercises done\.\n\nThe extra pack demo is on\. Go on with it\? yes or no: \nTo go on with it: .* watch -- demo\n$/,
	);
	assert.match(run("list", "typo").err, /no pack is called "typo"/);
});

test("a short name that fits several exercises of the core does not start one of a pack", async () => {
	const more = { "exercises/01_x/02_oz/y.test.ts": PASSES, "exercises/01_x/03_buzz/y.test.ts": PASSES };
	const { out, err, code } = (await repo("short_name", { ...DEMO, ...more, ...ON })).run("run", "z");
	assert.notEqual(code, 0);
	assert.match(out + err, /"z" fits 2 exercises, such as 01_x\/02_oz and 01_x\/03_buzz/);
});

test("after the core, watch goes on with a pack only after a yes", async () => {
	const copy = await repo("offer");
	await copy.write(ON);
	const { offerPacks } = await copy.module<typeof import("./extras.ts")>("extras.ts");
	const { currentPack } = await copy.module<typeof import("./pack.ts")>("pack.ts");
	for (const [answer, want] of [
		["no", []],
		["yes", ["demo"]],
	] as const) {
		const watched: (string | undefined)[] = [];
		await offerPacks(
			async () => void watched.push(currentPack()?.name),
			() => typed(answer),
		);
		assert.deepEqual(watched, want);
		assert.equal(currentPack(), undefined);
	}
});

test("a service that does not answer never looks like a wrong answer", async () => {
	const { run, write } = await repo("missing", { ...DEMO, ...ON, "missing.txt": "a server. Start it" });
	const one = run("run", "demo/01_z");
	assert.equal(one.code, 1);
	assert.match(one.out, /^NOT RUN {2}demo\/01_z\n\n.*no test has run\. The exercise needs\na server\. Start it\n$/);
	assert.match(run("list").out, /not run {2}demo\/01_z \(demo is not ready\)\n\n0\/1 done\n$/);
	assert.match(run("extras").out, /demo: on, but not ready: it needs a server\. Start it\n/);
	for (const args of [
		["demo"],
		["solutions", "demo"],
		["shipped", "demo"],
		["wrong", "demo/01_z"],
		["sound", "demo"],
		["compare", "demo"],
	]) {
		assert.deepEqual(
			run("verify", ...args),
			{ out: "skipped, needs a server. Start it\nNothing was checked.\n", err: "", code: 0 },
			args.join(" "),
		);
	}
	for (const mode of ["hints", "paths"]) assert.match(run("verify", mode, "demo").out, /all 1 exercises pass|every exercise named/, mode);

	// The questions come first, because they need no server.
	await write({ "extras/demo/exercises/01_z/PREDICT.md": "## Why?\n\n## Ready? Write yes below once your answers are final.\n" });
	assert.match(run("run", "demo/01_z").out, /predict before you run/);
	await rm(join(tmp, "missing", "extras/demo/exercises/01_z/PREDICT.md"));

	// The server stops between the first look and the test.
	await rm(join(tmp, "missing", "missing.txt"));
	const stops = 'console.log("typescriptlings: not run: the server");\nprocess.exit(1);\n';
	await write({ "extras/demo/exercises/01_z/z.test.ts": stops, "extras/demo/solutions/01_z/z.test.ts": stops });
	assert.match(run("run", "demo/01_z").out, /^NOT RUN {2}demo\/01_z\n[\s\S]*\nthe server\n$/);
	const fails =
		'import assert from "node:assert/strict";\nimport { writeFileSync } from "node:fs";\nimport { test } from "node:test";\ntest("t", () => { writeFileSync(FILE, "the server"); assert.fail("connection lost"); });\n';
	await write({ "extras/demo/exercises/01_z/z.test.ts": fails.replace("FILE", JSON.stringify(join(tmp, "missing", "missing.txt"))) });
	assert.match(
		run("run", "demo/01_z").out,
		/^NOT RUN {2}demo\/01_z\n[\s\S]*\nthe server\n$/,
		"it stopped in the middle, and a test failed",
	);
	await rm(join(tmp, "missing", "missing.txt"));
	await write({ "extras/demo/exercises/01_z/z.test.ts": stops });
	const shipped = run("verify", "shipped", "demo");
	assert.match(shipped.out, /was not run, it needs the server/);
	assert.equal(shipped.code, 1);
	assert.match(run("verify", "wrong", "demo").out, /two: was not run, it needs the server/);
});

test("watch goes on by itself when the service is back", async () => {
	const { root } = await repo("back", {
		...DEMO,
		...ON,
		"missing.txt": "a server",
		"extras/demo/exercises/01_z/z.ts": "export const z: number = 1;\n",
	});
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	const child = spawn(process.execPath, ["runner/main.ts", "watch", "demo"], { cwd: root, env, stdio: ["ignore", "pipe", "inherit"] });
	after(() => child.kill("SIGKILL"));
	let out = "";
	child.stdout.setEncoding("utf8").on("data", (part: string) => (out += part));
	const until = async (what: RegExp): Promise<void> => {
		for (let i = 0; !what.test(out); i++) {
			assert.ok(i < 1500, `${what} did not come in 30 seconds:\n${out}`);
			await pause(20);
		}
	};
	await until(/NOT RUN[\s\S]*Watching for changes/);
	await rm(join(root, "missing.txt"));
	await until(/Every exercise of demo is done\./);
});

test("the verify modes check a pack that is off, with its helpers and its packages", async () => {
	const { run, write, root } = await repo("verify");
	const want = {
		solutions: /All 1 in solutions\/ pass/,
		shipped: /All 1 fail as shipped/,
		wrong: /all 1 wrong solutions are caught/,
		sound: /all 1 sound designs are accepted/,
		judgement: /The pack demo has no triage/,
	};
	for (const [mode, text] of Object.entries(want)) {
		const { out, code } = run("verify", mode, "demo");
		assert.match(out, text);
		assert.equal(code, 0, mode);
	}
	for (const mode of ["solutions", "wrong"]) {
		assert.match(run("verify", mode, "demo/01_z").out, /[Aa]ll 1 /);
		assert.match(run("verify", mode, "demo/02").err, /no exercise in 02/, "a name that fits nothing must not look like a pass");
	}
	assert.ok(existsSync(join(root, "extras/demo/node_modules/zed/zed.js")), "a copy only links to the packages");
	assert.deepEqual(run("verify", "paths", "demo").code, 0);
	await write({ "extras/demo/README.md": "01_z, 01_x/01_y, 02_gone and 09_old/01_gone\n" });
	assert.match(run("verify", "paths", "demo").out, /README\.md:1: 02_gone[\s\S]*09_old\/01_gone[\s\S]*2 names/);
	assert.match(run("verify", "paths").out, /every exercise named/, "the core does not read the packs");
});

test("setup does nothing without a terminal", async () => {
	const { run, root } = await repo("no-terminal");
	for (const args of [["demo"], ["demo", "--remove"], ["--remove", "demo"]]) {
		const { out, err, code } = run("setup", ...args);
		assert.deepEqual([out, code], ["", 1], args.join(" "));
		assert.match(err, /the input is not a terminal\. Nothing was done/);
	}
	for (const args of [[], ["typo"], ["demo", "demo"], ["demo/01_z"]]) {
		const { err, code } = run("setup", ...args);
		assert.equal(code, 1);
		assert.match(err, /needs the name of one pack|no pack is called/);
	}
	for (const args of [["--help"], ["demo", "-h"]]) {
		const { out, code } = run("setup", ...args);
		assert.equal(code, 0);
		assert.match(out, /^usage: npm run setup -- <pack> \[--remove\]\n/);
	}
	assert.ok(!existsSync(join(root, ".typescriptlings/extras")));
});

/** Somebody who types these lines and then ends the input. */
function typed(...all: string[]): Input {
	return { line: async () => all.shift(), close() {} };
}

/** A walk with these answers, and what it said so far. */
function walkWith(input: Input, signal = new AbortController().signal, Kind = Walk): { walk: Walk; said: () => string } {
	let text = "";
	return { walk: new Kind(input, (part) => (text += part), signal), said: () => text };
}

test("a pack is on only when its setup has come to the end", async () => {
	const copy = await repo("ends");
	const { walkThrough } = await copy.module<typeof import("./extras.ts")>("extras.ts");
	const { packs } = await copy.module<typeof import("./packs.ts")>("packs.ts");
	// The classes of the copy are others than ours, so the walk has to be one of the copy.
	const own = await copy.module<typeof import("./walk.ts")>("walk.ts");
	const on = join(copy.root, ".typescriptlings/extras/demo/on");
	const go = async (remove: boolean, ...answers: string[]): Promise<string> => {
		let text = "";
		await walkThrough(packs[0]!, remove, new own.Walk(typed(...answers), (part) => (text += part), new AbortController().signal));
		return text;
	};
	assert.match(await go(false, "no"), /\nStopped\. Nothing was done\. To begin again: .* setup -- demo\n$/);
	await assert.rejects(go(false), /the answer cannot be read, so this step was not done/);
	assert.ok(!existsSync(on));
	assert.match(await go(false, "yes"), /The pack demo is on\. Start with: npm run watch -- demo\n$/);
	assert.ok(existsSync(on));
	assert.match(await go(true, "no"), /Stopped\. Nothing was removed\.\n$/);
	assert.match(await go(true, "Y"), /removed\n$/);
});

test("a step runs its command only after a yes, and looks again afterwards", async () => {
	const cases: {
		name: string;
		answers?: string[];
		there?: boolean;
		works?: boolean;
		ran: boolean;
		fails?: RegExp | typeof Stopped | typeof NoAnswer;
	}[] = [
		{ name: "there already", there: true, ran: false },
		{ name: "yes", answers: ["yes"], ran: true },
		{ name: "y after two typos", answers: ["ok", "", " Y "], ran: true },
		{ name: "no", answers: ["No"], ran: false, fails: Stopped },
		{ name: "the input ends", ran: false, fails: NoAnswer },
		{
			name: "it ran without effect",
			answers: ["yes"],
			works: false,
			ran: true,
			fails: /step 1, a thing: the command ran, and still: nothing/,
		},
	];
	for (const { name, answers = [], there: before = false, works = true, ran: wantRan, fails } of cases) {
		let [there, ran] = [before, false];
		const step: Step = {
			title: "a thing",
			why: "it is needed",
			command: "make thing",
			check: async () => ({ found: there ? "a thing" : "nothing", ok: there }),
			async run() {
				ran = true;
				there = works;
			},
		};
		const { walk, said } = walkWith(typed(...answers));
		if (fails === undefined) await walk.step(step);
		else await assert.rejects(walk.step(step), fails, name);
		assert.equal(ran, wantRan, name);
		assert.equal(said().includes("make thing"), !before, `${name}: the command is shown unless nothing is to be done`);
	}
});

test("Ctrl+C at a question stops, although the reading goes on", async () => {
	const stop = new AbortController();
	const { walk } = walkWith({ line: () => new Promise(() => {}), close() {} }, stop.signal);
	const answer = walk.yes("Do it?");
	stop.abort();
	await assert.rejects(answer, Stopped);
});

test("a line counts once it is complete, however it arrives", async () => {
	const stream = new PassThrough();
	const input = linesFrom(stream as unknown as NodeJS.ReadStream);
	stream.write("ye");
	stream.write("s\nno\nhalf");
	assert.deepEqual([await input.line(), await input.line()], ["yes", "no"]);
	const later = new PassThrough();
	later.pause(); // as watch leaves the terminal
	const next = linesFrom(later as unknown as NodeJS.ReadStream).line();
	later.write("yes\n");
	assert.equal(await next, "yes");
	stream.end();
	assert.equal(await input.line(), undefined, "half a line and the end of the input");
	assert.equal(await linesFrom(stream as unknown as NodeJS.ReadStream).line(), undefined, "a stream that has ended before");
});

/** Listens on port and answers the first message as Postgres does. */
async function answering(t: TestContext, port: number, text: string): Promise<number> {
	const server: Server = createServer((socket) => socket.on("error", () => {}).once("data", () => socket.end(text)));
	t.after(() => server.close());
	await new Promise<void>((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
	return (server.address() as { port: number }).port;
}

test("an open port is not yet a Postgres server", async (t) => {
	for (const [text, want] of [
		["N", true],
		["S", true],
		["", false],
		["HTTP/1.1 400", false],
	] as const) {
		assert.equal(await answers(await answering(t, 0, text)), want, JSON.stringify(text));
	}
	const taken = await answering(t, 0, "N");
	assert.equal(await isFree(taken), false);
	const port = await freePort();
	assert.ok(port >= 54429, "far from 5432, and from the ports of the Go course");
	assert.equal(await answers(port), false, "nobody listens there");
});

const DOCKER = `#!/bin/sh
here=$(dirname "$0")
echo "$@" >> "$here/log"
case "$1 $2" in
"image inspect") test -e "$here/image" ;;
"pull "*) touch "$here/image" ;;
"run "*) test -n "$POSTGRES_PASSWORD" && touch "$here/container" ;;
"start "*) test ! -e "$here/taken" && touch "$here/container" ;;
"container inspect") test -e "$here/container" && echo "true typescriptlings.pack=postgres typescriptlings.folder=$(cat "$here/label")" ;;
"rm "*) rm "$here/container" ;;
esac
`;

// Docker is not here, so a script stands in for it. This checks which commands the
// container way sends and in which order, not that they work.
test("the container way pulls, runs and removes its own container only", {
	skip: process.platform === "win32" && "the stand-in for docker is a script for sh",
}, async (t) => {
	const { root, module } = await repo("container", {});
	const bin = join(root, "bin");
	await mkdir(bin);
	await writeFile(join(bin, "docker"), DOCKER);
	await chmod(join(bin, "docker"), 0o755);
	process.env.PATH = `${bin}${delimiter}${PATH}`;
	t.after(() => {
		process.env.PATH = PATH;
	});
	const pack = await module<typeof import("./postgres.ts")>("postgres.ts");
	const { whyNotOurs } = await module<typeof import("./ours.ts")>("ours.ts");
	assert.deepEqual(await pack.findTool(), { tool: "docker" });
	const folder = join(await realpath(root), ".typescriptlings/extras/postgres");
	await writeFile(join(bin, "label"), folder);
	const log = (): string => (existsSync(join(bin, "log")) ? readFileSync(join(bin, "log"), "utf8") : "");

	const port = await pack.freePort();
	const { walk, said } = walkWith(typed("yes", "yes"));
	const steps = pack.containerSteps(walk, { way: "container", tool: "docker" });
	// The server of the container comes up after a while.
	while (!log().includes("\nrun ")) await Promise.race([steps, pause(10)]);
	await answering(t, port, "N");
	const server = await steps;
	assert.equal(server.port, port);
	assert.deepEqual(pack.loadServer(), server);
	assert.ok(!(said() + log()).includes(server.password), "the password is shown");
	assert.match(said(), /First: .* in the variable POSTGRES_PASSWORD\.\n {2}Command: docker run/);
	assert.match(
		log(),
		new RegExp(
			`\\npull docker.io/library/postgres:17-alpine\\n[\\s\\S]*\\nrun .*--publish 127\\.0\\.0\\.1:${port}:5432 .*POSTGRES_PASSWORD docker`,
		),
	);

	assert.ok(
		log().includes(` --name ${server.container} --label typescriptlings.pack=postgres --label typescriptlings.folder=${folder} `),
		log(),
	);
	assert.match(server.container!, /^typescriptlings-postgres-[0-9a-f]{12}$/, "no other copy of the repo can have the same name");

	// The same server.json in a copy of the repo, or a container that somebody else made with this name.
	await writeFile(join(bin, "label"), "/another/folder");
	assert.match((await whyNotOurs(server))!, /does not have the labels of this folder/);
	const other = walkWith(typed("no"));
	await assert.rejects(pack.remove(other.walk));
	assert.doesNotMatch(other.said(), /Command:/);
	assert.match(other.said(), /the container typescriptlings-postgres-\w+ does not have the labels of this folder, so it is left alone/);
	await writeFile(join(bin, "label"), folder);

	await writeFile(join(bin, "taken"), "");
	await rename(join(bin, "container"), join(bin, "asleep"));
	await writeFile(join(bin, "docker"), DOCKER.replace('test -e "$here/container" && echo "true', 'echo "false'));
	const taken = pack.containerSteps(walkWith(typed("yes")).walk, server);
	await assert.rejects(
		taken,
		(err: Error) => err.constructor.name === "Error" && /To start over: .* setup -- postgres --remove$/.test(err.message),
	);
	await writeFile(join(bin, "docker"), DOCKER);
	await rename(join(bin, "asleep"), join(bin, "container"));

	const no = walkWith(typed("no"));
	await assert.rejects(pack.remove(no.walk), (err: Error) => err.constructor.name === "Stopped");
	assert.ok(pack.loadServer() !== undefined && !log().includes("\nrm "), "the answer was no, and something is gone");
	await pack.remove(walkWith(typed("yes")).walk);
	assert.ok(log().includes(`\nrm --force --volumes ${server.container}\n`), log());
	assert.ok(!existsSync(join(root, ".typescriptlings/extras")), "the folder of the server is still there");
	const again = walkWith(typed());
	await pack.remove(again.walk);
	assert.match(again.said(), /There is nothing to remove/);
});

/** The file runs-on names the folder on which this server really runs. */
const PSQL = `#!/bin/sh
cd "$(dirname "$0")"
sql=$(cat)
case "$sql" in
*data_directory*) cat folder ;;
*pg_stat_file*) test -e "$(cat runs-on)/$(echo "$sql" | cut -d "'" -f 2)" && echo t || echo f ;;
*) cat parent ;;
esac
`;

/**
 * A repo in which the pack looks set up, with stand-ins for the programs of Postgres. psql
 * says whose server it is, and pg_ctl writes down how it was called and fails.
 */
async function standIns(t: TestContext, name: string) {
	const lock = JSON.stringify({ packages: { "node_modules/pg": { version: "8.1.0" } } });
	const copy = await repo(name, {
		"extras/postgres/package-lock.json": lock,
		"extras/postgres/node_modules/.package-lock.json": lock,
		"extras/postgres/node_modules/pg/package.json": "{}",
		"bin/postgres": '#!/bin/sh\necho "postgres (PostgreSQL) 99.1 (stand-in)"\n',
		"bin/initdb": '#!/bin/sh\nmkdir -p "$2" && echo 99 > "$2/PG_VERSION"\n',
		"bin/psql": PSQL,
		"bin/pg_ctl": '#!/bin/sh\necho "$@" >> "$(dirname "$0")/log"\nexit 1\n',
		"bin/docker": "#!/bin/sh\nexit 1\n",
		"bin/podman": "#!/bin/sh\nexit 1\n",
	});
	const root = await realpath(copy.root);
	const bin = join(root, "bin");
	for (const f of ["postgres", "initdb", "psql", "pg_ctl", "docker", "podman"]) await chmod(join(bin, f), 0o755);
	process.env.PATH = `${bin}${delimiter}${PATH}`;
	// Two programs that are not ours. For ps, the name of the second one is postgres.
	const named = join(root, "another/postgres");
	await mkdir(join(root, "another"));
	await symlink(process.execPath, named);
	const loop = ["-e", "process.title = process.argv[1]; setInterval(() => {}, 1000)"];
	const others: ChildProcess[] = ["some-editor", "postgres"].map((title) => spawn(named, [...loop, title], { stdio: "ignore" }));
	t.after(() => {
		process.env.PATH = PATH;
		for (const other of others) other.kill("SIGKILL");
	});
	for (const [i, title] of ["some-editor", "postgres"].entries()) {
		while (spawnSync("ps", ["-o", "comm=", "-p", String(others[i]!.pid)], { encoding: "utf8" }).stdout.trim() !== title) await pause(10);
	}
	const folder = join(root, ".typescriptlings/extras/postgres/server");
	const port = await answering(t, 0, "N");
	const own = await copy.module<typeof import("./walk.ts")>("walk.ts");
	return {
		...copy,
		// The classes of the copy are others than ours, so the walk has to be one of the copy.
		walkWith: (input: Input) => walkWith(input, undefined, own.Walk),
		pack: await copy.module<typeof import("./postgres.ts")>("postgres.ts"),
		ours: await copy.module<typeof import("./ours.ts")>("ours.ts"),
		folder,
		server: { way: "programs", port, user: "typescriptlings", password: "x", programs: bin } as const,
		editor: others[0]!.pid!,
		postgres: others[1]!.pid!,
		/** A postmaster.pid with this number. */
		async pidFile(number: number, of = `${folder}/data`) {
			await copy.write({ ".typescriptlings/extras/postgres/server/data/postmaster.pid": `${number}\n${of}\n0\n${port}\n` });
		},
		/** The folder that the server names, and the number of the process that answers our login has as its parent. */
		async psqlSays(where: string, parent = 0, runsOn = where) {
			await writeFile(join(bin, "folder"), `${where}\n`);
			await writeFile(join(bin, "parent"), `${parent}\n`);
			await writeFile(join(bin, "runs-on"), runsOn === "" ? "/nowhere\n" : `${runsOn}\n`);
		},
		pgCtl: () => (existsSync(join(bin, "log")) ? readFileSync(join(bin, "log"), "utf8") : ""),
		async nobodyWasEnded() {
			await pause(50);
			for (const { exitCode, signalCode } of others)
				assert.deepEqual([exitCode, signalCode], [null, null], "a program that is not ours was ended");
		},
	};
}

const onLinux = { skip: process.platform !== "linux" && "the stand-ins have only been made for Linux" };
const isKind =
	(name: string, text = /(?:)/) =>
	(err: Error) =>
		err.constructor.name === name && text.test(err.message);
const MAY_RUN =
	/a Postgres server may be running on .*[\s\S]*nothing was stopped or deleted\.[\s\S]*\n {2}rm \.typescriptlings\/extras\/postgres\/server\/data\/postmaster\.pid\n/;

test("without a server.json that can be read, remove stops nothing", onLinux, async (t) => {
	for (const [name, damaged] of [
		["gone", undefined],
		["damaged", '{ "way": "progr'],
		["half", '{ "way": "programs", "port": 5432 }'],
	] as const) {
		const s = await standIns(t, `json-${name}`);
		await s.psqlSays(`${s.folder}/data`, s.postgres);
		await s.pidFile(s.postgres);
		if (damaged !== undefined) await writeFile(join(s.folder, "server.json"), damaged);
		const first = s.walkWith(typed("yes"));
		await assert.rejects(s.pack.remove(first.walk), isKind("Advice", MAY_RUN));
		assert.ok(existsSync(join(s.folder, "data")), "a server may be running on this folder");

		// By now the number belongs to a program that is no Postgres.
		await s.pidFile(s.editor);
		const { walk, said } = s.walkWith(typed("yes"));
		await s.pack.remove(walk);
		assert.match(
			said(),
			/Its server\.json cannot be read\. If you chose a container, this shows it:\n {4}docker ps --all --filter label=typescriptlings\.pack=postgres\n/,
		);
		assert.doesNotMatch(said(), /Command:/);
		assert.ok(!existsSync(s.folder));
		assert.equal(s.pgCtl(), "");
		await s.nobodyWasEnded();
	}
});

test("remove stops a server only when every proof is there", onLinux, async (t) => {
	const s = await standIns(t, "whose");
	const elsewhere = join(s.root, "another");
	const cases = [
		{ what: "it uses another folder", where: elsewhere, parent: s.postgres },
		{ what: "it does not take our password", where: "", parent: s.postgres },
		{ what: "postmaster.pid names another process", where: `${s.folder}/data`, parent: 1 },
	];
	for (const { what, where, parent } of cases) {
		await s.pack.saveServer(s.server);
		await s.pidFile(s.postgres);
		await s.psqlSays(where, parent);
		assert.equal(await s.ours.canStop(s.server), false, what);
		await assert.rejects(s.pack.remove(s.walkWith(typed("yes")).walk), isKind("Advice", MAY_RUN), what);
		assert.ok(existsSync(s.folder), what);
	}
	// The postmaster.pid of a copied repo names the folder of the original, which has the same one.
	await s.write({ "another/postmaster.pid": `${s.postgres}\n` });
	await s.pidFile(s.postgres, elsewhere);
	await s.psqlSays(elsewhere, s.postgres);
	assert.match((await s.ours.whyNotOurs(s.server))!, /uses another folder, .*another, so it is left alone/);
	await s.pack.remove(s.walkWith(typed("yes")).walk);
	assert.ok(!existsSync(s.folder), "the folder of the copy is ours");

	// A renamed repo and a copy at its old path: the server names the folder of the copy, and runs on the other.
	await s.pack.saveServer(s.server);
	await s.pidFile(s.postgres);
	await s.psqlSays(`${s.folder}/data`, s.postgres, elsewhere);
	assert.equal(await s.ours.canStop(s.server), false);
	await assert.rejects(s.pack.remove(s.walkWith(typed("yes")).walk), isKind("Advice", MAY_RUN));
	assert.equal(s.pgCtl(), "");

	// It is ours at the question, and another one when the answer comes.
	const setUp = async (): Promise<void> => {
		await s.pack.saveServer(s.server);
		await s.pidFile(s.postgres);
		await s.psqlSays(`${s.folder}/data`, s.postgres);
	};
	await setUp();
	const slow = s.walkWith({
		async line() {
			await s.psqlSays(elsewhere, s.postgres);
			return "yes";
		},
		close() {},
	});
	await assert.rejects(s.pack.remove(slow.walk), isKind("Advice", MAY_RUN));
	assert.match(slow.said(), /Command: .*pg_ctl .* stop/);
	assert.equal(s.pgCtl(), "");

	await setUp();
	await assert.rejects(s.pack.remove(s.walkWith(typed("yes")).walk), /pg_ctl: exit code 1/);
	assert.match(s.pgCtl(), /^-D \.typescriptlings\/extras\/postgres\/server\/data .* stop\n$/);
	assert.ok(s.pack.loadServer() !== undefined, "the server could not be stopped, so its folder stays");
	await s.nobodyWasEnded();
});

// The server still names the old path, and so does postmaster.pid.
test("a server whose repo was renamed meanwhile is still ours, and is stopped first", onLinux, async (t) => {
	for (const cloned of [false, true]) {
		const s = await standIns(t, `renamed-${cloned}`);
		const old = join(s.root, "old-name");
		if (cloned) await s.write({ "old-name/postmaster.pid": "1\n" }); // another repo is at the old path by now
		await s.pack.saveServer(s.server);
		await s.pidFile(s.postgres, old);
		await s.psqlSays(old, s.postgres, join(s.root, "another"));
		assert.match((await s.ours.whyNotOurs(s.server))!, /uses another folder/);
		await assert.rejects(s.pack.remove(s.walkWith(typed("yes")).walk), isKind("Advice", MAY_RUN), "without a proof nothing goes");
		assert.ok(existsSync(join(s.folder, "data")));

		await s.psqlSays(old, s.postgres, `${s.folder}/data`);
		assert.equal(await s.ours.whyNotOurs(s.server), undefined);
		await assert.rejects(s.pack.remove(s.walkWith(typed("yes")).walk), /pg_ctl: exit code 1/);
		assert.match(s.pgCtl(), / stop\n$/);
		assert.deepEqual(await readdir(join(s.folder, "data")), ["postmaster.pid"], "the empty file is gone again");
		await s.nobodyWasEnded();
	}
});

test("remove leaves a link alone, and what it leads to", onLinux, async (t) => {
	const s = await standIns(t, "link");
	const real = join(s.root, "somewhere");
	await mkdir(real);
	await mkdir(join(s.folder, ".."), { recursive: true });
	await s.write({ "somewhere/server.json": JSON.stringify(s.server), "somewhere/data/postmaster.pid": `${s.postgres}\n${real}/data\n` });
	await symlink(real, s.folder);
	await s.psqlSays(`${real}/data`, s.postgres);
	assert.equal(await s.ours.canStop(s.server), false, "nothing is proven through a link");
	await assert.rejects(
		s.pack.remove(s.walkWith(typed("yes")).walk),
		isKind("Advice", /is a link, [\s\S]*stop it first:\n {2}\S*pg_ctl .* stop\nThen delete the link yourself$/),
	);
	assert.ok(existsSync(real) && existsSync(s.folder));
	assert.equal(s.pgCtl(), "");
	await s.nobodyWasEnded();
});

test("setup names what it deletes, and deletes nothing before a yes", onLinux, async (t) => {
	const s = await standIns(t, "leftover");
	await s.write({ ".typescriptlings/extras/postgres/server/server.json": "{", ".typescriptlings/extras/postgres/server/data/x": "old" });
	const old = join(s.folder, "data/x");
	const no = s.walkWith(typed("no"));
	await assert.rejects(s.pack.postgres.setup(no.walk), isKind("Stopped"));
	assert.match(
		no.said(),
		/its server\.json cannot be read\n {2}Delete: {2}\.typescriptlings\/extras\/postgres\/server\n {2}First: .*\n {2}Command: .*initdb/,
	);
	assert.ok(existsSync(old));

	await s.pidFile(s.postgres);
	await assert.rejects(s.pack.postgres.setup(s.walkWith(typed("yes")).walk), isKind("Advice", MAY_RUN));
	assert.ok(existsSync(old));

	await s.pidFile(s.editor);
	await assert.rejects(s.pack.postgres.setup(s.walkWith(typed("yes", "no")).walk), isKind("Stopped"));
	assert.ok(!existsSync(old));
	assert.ok(s.pack.loadServer() !== undefined);
	assert.deepEqual(await readdir(join(s.folder, "..")), ["server"], "nothing unfinished stays");
	assert.match(no.said(), /First: {3}typescriptlings writes a new password into the file that --pwfile names\.\n {2}Command: .*initdb/);
	await s.nobodyWasEnded();
});

test("a stop or an error while the folder is made leaves nothing, and two setups at once share one", onLinux, async (t) => {
	const s = await standIns(t, "at-once");
	const state = join(s.folder, "..");
	const signal = new AbortController().signal;
	const make = (n: number, wait: () => Promise<unknown>) =>
		s.pack.newFolder(join(state, `unfinished-${n}`), signal, async () => {
			await s.pack.saveServer({ ...s.server, password: String(n) }, join(state, `unfinished-${n}`));
			await wait();
		});
	await assert.rejects(
		make(1, async () => assert.fail("no space")),
		/no space/,
	);
	await assert.rejects(
		s.pack.newFolder(join(state, "unfinished-2"), AbortSignal.abort(), async () => {}),
		isKind("Stopped"),
	);
	assert.deepEqual(await readdir(state), []);
	const first = make(3, async () => {});
	await Promise.all([first, make(4, () => first)]);
	assert.equal(s.pack.loadServer()?.password, "3", "the slower one uses the folder of the other");
	assert.deepEqual(await readdir(state), ["server"]);

	await mkdir(join(state, "unfinished-5"));
	await rm(s.folder, { recursive: true });
	const { walk, said } = s.walkWith(typed("yes"));
	await s.pack.remove(walk);
	assert.match(said(), /Delete: {2}\.typescriptlings\/extras\/postgres\/unfinished-5\n/, "what a killed setup has left");
	assert.ok(!existsSync(state));
});

test("an old postmaster.pid that blocks the start leads to a way that works", onLinux, async (t) => {
	const s = await standIns(t, "blocked");
	await s.pack.saveServer({ ...s.server, port: await s.pack.freePort() });
	await s.pidFile(s.editor);
	await writeFile(join(s.folder, "data/PG_VERSION"), "99\n");
	const { walkThrough } = await s.module<typeof import("./extras.ts")>("extras.ts");
	const error = await walkThrough(s.pack.postgres, false, s.walkWith(typed("yes")).walk).catch((err: Error) => err.message);
	assert.match(
		error!,
		/has the number \d+, and a running program \(some-editor\) has this number now\. That program is left alone\. If it is the server of this pack and it hangs, wait and run this again\. Otherwise start over with: .* --remove$/,
	);
	await s.pack.remove(s.walkWith(typed("yes")).walk);
	assert.doesNotMatch(s.pgCtl(), / stop/);
	await s.nobodyWasEnded();
});

test("a start that fails each time leads to a way that works, and saves no port", onLinux, async (t) => {
	const s = await standIns(t, "broken");
	await s.pack.saveServer(s.server); // its port is taken, so the start gets another one
	const START_OVER = /The databases hold nothing that you need\. To start over: npm run setup -- postgres --remove$/;
	await assert.rejects(s.pack.postgres.setup(s.walkWith(typed()).walk), isKind("Advice", START_OVER), "the data folder is gone");
	await s.write({ ".typescriptlings/extras/postgres/server/data/PG_VERSION": "99\n" });
	await assert.rejects(s.pack.postgres.setup(s.walkWith(typed("yes")).walk), isKind("Advice", START_OVER));
	assert.match(s.pgCtl(), / start\n$/);
	assert.equal(s.pack.loadServer()?.port, s.server.port, "our server may still hang on the old port");
	await s.pack.remove(s.walkWith(typed("yes")).walk);
	assert.ok(!existsSync(s.folder));
});

test("a port that is taken before the start is replaced, and the question comes again", onLinux, async (t) => {
	const s = await standIns(t, "port");
	const port = await s.pack.freePort();
	await s.pack.saveServer({ ...s.server, port });
	await s.write({ ".typescriptlings/extras/postgres/server/data/PG_VERSION": "99\n" });
	let asked = 0;
	const { walk, said } = s.walkWith({
		async line() {
			if (++asked > 1) return "no";
			await answering(t, port, "N");
			return "yes";
		},
		close() {},
	});
	await assert.rejects(s.pack.postgres.setup(walk), isKind("Stopped"));
	assert.match(
		said(),
		new RegExp(
			`Step 4 of 5[\\s\\S]*-p ${port}[\\s\\S]*Port ${port} was taken in the meantime\\. Once more, with another one\\.\\n\\nStep 4 of 5`,
		),
	);
	assert.equal(said().match(/-p \d+/g)?.length, 2);
	assert.notEqual(said().match(/-p \d+/g)?.[1], `-p ${port}`);
});

test("programs that cannot be used are named, with a place to get newer ones", onLinux, async (t) => {
	const s = await standIns(t, "old");
	const look = async (): Promise<string> => {
		const { walk, said } = s.walkWith(typed("no"));
		await assert.rejects(s.pack.choose(walk, undefined, []));
		return said();
	};
	await rm(join(s.root, "bin/psql"));
	assert.match(await look(), /Check: {3}Postgres 99\.1 is in \S+bin, but psql is not, and the pack needs it\n/);
	await writeFile(join(s.root, "bin/postgres"), '#!/bin/sh\necho "postgres (PostgreSQL) 14.2 (Ubuntu 14.2-1)"\n');
	assert.match(
		await look(),
		/Check: {3}Postgres 14\.2 is in \S+bin, and the pack needs version 15 or later\n[\s\S]*https:\/\/www\.postgresql\.org\/download\//,
	);
});

test("the driver is there when each package of the lock file has its version", async () => {
	const lock = (version: string): string => JSON.stringify({ packages: { "": {}, "node_modules/pg": { version } } });
	const { module, write } = await repo("driver", { "extras/postgres/package-lock.json": lock("8.1.0") });
	const { hasDriver } = await module<typeof import("./postgres.ts")>("postgres.ts");
	assert.equal(hasDriver(), false);
	await write({ "extras/postgres/node_modules/.package-lock.json": lock("8.1.0") });
	assert.equal(hasDriver(), false, "npm noted it, and the package is gone");
	await write({ "extras/postgres/node_modules/pg/package.json": "{}" });
	assert.equal(hasDriver(), true);
	await write({ "extras/postgres/package-lock.json": lock("8.2.0") });
	assert.equal(hasDriver(), false, "an update of the repo wants another version");
});

test("a pack of packages installs them, tries them, and removes only them", async (t) => {
	const lock = JSON.stringify({ packages: { "": {}, "node_modules/zed": { version: "1.0.0" } } });
	const { root, module } = await repo("library", {
		"extras/tracing/package-lock.json": lock,
		"extras/tracing/_kit/try.ts":
			'import { existsSync } from "node:fs";\nif (existsSync("broken")) throw new Error("no span");\nconsole.log("two spans");\n',
		"extras/tracing/exercises/01_z/z.ts": "// mine\n",
		// Installs what the lock file names, and writes down how it was called.
		"bin/npm": `#!/bin/sh
echo "$@" >> npm.log
mkdir -p extras/tracing/node_modules/zed
echo '{}' > extras/tracing/node_modules/zed/package.json
cp extras/tracing/package-lock.json extras/tracing/node_modules/.package-lock.json
`,
		"bin/npm.cmd": [
			"@echo off",
			"echo %*>> npm.log",
			"mkdir extras\\tracing\\node_modules\\zed",
			"echo {}> extras\\tracing\\node_modules\\zed\\package.json",
			"copy /y extras\\tracing\\package-lock.json extras\\tracing\\node_modules\\.package-lock.json >nul",
			"",
		].join("\r\n"),
	});
	await chmod(join(root, "bin/npm"), 0o755);
	process.env.PATH = `${join(root, "bin")}${delimiter}${PATH}`;
	t.after(() => {
		process.env.PATH = PATH;
	});
	const { tracing } = await module<typeof import("./tracing.ts")>("tracing.ts");
	const modules = join(root, "extras/tracing/node_modules");

	assert.match((await tracing.missing())!, /not installed\. Install them with: .* setup -- tracing$/);
	await assert.rejects(tracing.setup(walkWith(typed("no")).walk));
	assert.ok(!existsSync(join(root, "npm.log")), "a no runs nothing");

	const first = walkWith(typed("yes"));
	await tracing.setup(first.walk);
	assert.equal((await readFile(join(root, "npm.log"), "utf8")).trim(), "ci --prefix extras/tracing --ignore-scripts --no-audit --no-fund");
	assert.match(first.said(), /Step 2 of 2: a real test[\s\S]* {2}Done: {4}two spans\n$/);
	assert.equal(await tracing.missing(), undefined);

	await writeFile(join(root, "broken"), "");
	await assert.rejects(tracing.setup(walkWith(typed()).walk), /the test failed: node(\.exe)?: exit code 1/);

	await assert.rejects(tracing.remove(walkWith(typed("no")).walk));
	assert.ok(existsSync(modules), "a no deletes nothing");
	await tracing.remove(walkWith(typed("yes")).walk);
	assert.ok(!existsSync(modules));
	assert.ok(existsSync(join(root, "extras/tracing/exercises/01_z/z.ts")), "the code of the learner stays");
	const again = walkWith(typed());
	await tracing.remove(again.walk);
	assert.match(again.said(), /There is nothing to remove/);
});

/** Each file below a folder with its text. It does not go into links. */
async function contents(dir: string): Promise<Record<string, string>> {
	const all = await readdir(dir, { recursive: true, withFileTypes: true });
	const files = all.filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
	return Object.fromEntries(await Promise.all(files.sort().map(async (f) => [f, await readFile(f, "utf8")])));
}

test("setup and remove go through no link, wherever it is on the way", async (t) => {
	const lock = JSON.stringify({ packages: { "": {}, "node_modules/zed": { version: "1.0.0" } } });
	const names = ["postgres", "tracing", "deploy"];
	const copy = await repo("links", {
		"bin/npm": '#!/bin/sh\ntouch "$(dirname "$0")/npm-ran"\n',
		"bin/npm.cmd": "@echo ran> bin\\npm-ran\r\n",
		...Object.fromEntries(
			names.flatMap((name) => [
				[`extras/${name}/package-lock.json`, lock],
				[`extras/${name}/node_modules/mine.txt`, "mine"],
				[`.typescriptlings/extras/${name}/on`, "today\n"],
				[`.typescriptlings/extras/${name}/mine.txt`, "mine"],
			]),
		),
		".typescriptlings/extras/postgres/server/server.json": "{",
		".typescriptlings/extras/postgres/server/data/mine.txt": "mine",
	});
	const { root } = copy;
	await chmod(join(root, "bin/npm"), 0o755);
	process.env.PATH = `${join(root, "bin")}${delimiter}${PATH}`;
	t.after(() => {
		process.env.PATH = PATH;
	});
	const { walkThrough } = await copy.module<typeof import("./extras.ts")>("extras.ts");
	const three = await Promise.all(names.map(async (name) => (await copy.module<Record<string, Pack>>(`${name}.ts`))[name]!));
	const { Walk: Own } = await copy.module<typeof import("./walk.ts")>("walk.ts");
	for (const pack of three) {
		const state = `.typescriptlings/extras/${pack.name}`;
		const links = [".typescriptlings", ".typescriptlings/extras", state, "extras", `extras/${pack.name}`];
		// Windows makes links to files only for an administrator, and links to folders for everybody.
		if (process.platform !== "win32") links.push(`${state}/on`);
		else t.diagnostic(`no link at ${state}/on was tried, because Windows does not let everybody make one`);
		links.push(`extras/${pack.name}/node_modules`);
		if (pack.name === "postgres") links.push(`${state}/server`, `${state}/server/data`);
		for (const link of links) {
			// The pack deploy has no packages, so it deletes nothing in extras.
			const removes = pack.name === "deploy" && link.startsWith("extras") ? [false] : [false, true];
			for (const remove of removes) {
				const [here, elsewhere] = [join(root, link), join(tmp, "elsewhere")];
				await rename(here, elsewhere);
				await symlink(elsewhere, here, "junction"); // only Windows looks at this word
				const files = async (): Promise<object> => ({
					...(await contents(root)),
					...((await stat(elsewhere)).isFile() ? { elsewhere: await readFile(elsewhere, "utf8") } : await contents(elsewhere)),
				});
				const before = await files();
				const { walk } = walkWith(typed("yes", "yes", "yes", "yes", "yes"), undefined, Own);
				const what = `${remove ? "remove" : "setup"} ${pack.name}, with a link at ${link}`;
				await assert.rejects(
					walkThrough(pack, remove, walk),
					(err: Error) => err.constructor.name === "Advice" && err.message.startsWith(`${link} is a link`),
					what,
				);
				assert.deepEqual(await files(), before, what);
				await rm(here);
				await rename(elsewhere, here);
			}
		}
	}
	assert.ok(!existsSync(join(root, "bin/npm-ran")));
});

test("the packs write and delete only through files.ts", async () => {
	for (const file of ["extras", "npm", "pack", "packs", "postgres", "ours", "tracing", "deploy"]) {
		const text = await readFile(join(import.meta.dirname, `${file}.ts`), "utf8");
		const names = [...text.matchAll(/import ([^;]*?) from "node:fs(?:\/promises)?";/g)].flatMap((m) => m[1]!.match(/\w+/g) ?? []);
		const reads = ["existsSync", "globSync", "lstatSync", "readFileSync", "realpathSync", "statSync", "readdir", "realpath"];
		assert.deepEqual(
			names.filter((name) => !reads.includes(name)),
			[],
			`${file}.ts takes this from node:fs, and it may follow a link`,
		);
	}
});

test("the pack deploy installs nothing, and its setup has no question", async () => {
	const { root, module } = await repo("deploy", {
		"extras/deploy/_kit/try.ts": 'console.log("it ended by itself");\n',
		".typescriptlings/extras/deploy/on": "today\n",
	});
	const { deploy } = await module<typeof import("./deploy.ts")>("deploy.ts");
	assert.match(deploy.opening!, /installs nothing/);
	const setup = walkWith(typed());
	await deploy.setup(setup.walk);
	assert.match(setup.said(), /Step 1 of 1: a real test[\s\S]* {2}Done: {4}it ended by itself\n$/);
	assert.equal(await deploy.missing(), undefined);
	const on = join(root, ".typescriptlings/extras/deploy/on");
	await assert.rejects(deploy.remove(walkWith(typed("no")).walk));
	assert.ok(existsSync(on));
	await deploy.remove(walkWith(typed("yes")).walk);
	assert.ok(!existsSync(on));
	const again = walkWith(typed());
	await deploy.remove(again.walk);
	assert.match(again.said(), /There is nothing to remove/);
});

test("Postgres that is found under two names counts once", {
	skip: process.platform === "win32" && "the stand-ins are scripts for sh",
}, async (t) => {
	const { root, write, module } = await repo("two-names", {});
	await write(
		Object.fromEntries(["initdb", "pg_ctl", "postgres"].map((name) => [`real/${name}`, '#!/bin/sh\necho "postgres (PostgreSQL) 14.9"\n'])),
	);
	for (const name of ["initdb", "pg_ctl", "postgres"]) await chmod(join(root, "real", name), 0o755);
	await symlink(join(root, "real"), join(root, "other"));
	process.env.PATH = `${join(root, "other")}${delimiter}/bin${delimiter}/usr/bin`;
	t.after(() => {
		process.env.PATH = PATH;
	});
	const { findPrograms } = await module<typeof import("./postgres.ts")>("postgres.ts");
	const { unfit } = await findPrograms(undefined, [join(root, "real"), join(root, "other")]);
	const ours = unfit.filter((text) => text.startsWith("Postgres 14.9"));
	assert.deepEqual(ours, [`Postgres 14.9 is in ${await realpath(join(root, "real"))}, and the pack needs version 15 or later`]);
});

test("a command can be pasted into a shell", () => {
	assert.equal(line("/a b/pg_ctl", ["-o", "-p 5", "start"]), "'/a b/pg_ctl' -o '-p 5' start");
});

test("an error of the server keeps its code, and nothing that is undefined", async () => {
	const dump = `  error: no\n      at a.ts:1:1\n    length: 90,\n    severity: 'ERROR',\n    code: '23505',\n    detail: 'Key (a)=(1) exists.',\n    hint: undefined,\n    constraint: 'one',\n    file: 'scan.l',\n    line: '1',\n    routine: 'x'\n  }\n`;
	assert.equal(
		shortenErrors(`before\n${dump}after\n`),
		`before\n  error: no\n      at a.ts:1:1\n    code: '23505',\n    detail: 'Key (a)=(1) exists.',\n    constraint: 'one',\n  }\nafter\n`,
	);
	assert.equal(shortenErrors("  {\n    hint: undefined,\n  }"), "  {\n    hint: undefined,\n  }");
	assert.match(
		await readFile(join(REPO, "extras/postgres/_kit/postgres.ts"), "utf8"),
		/`typescriptlings: not run: /,
		"what missingIn looks for",
	);
});
