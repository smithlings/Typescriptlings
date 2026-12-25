// Runs the program whose folder is in WHERE and looks at what it prints. It does
// not read the code. BRIEF.md says what the program has to do.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";

/** The first line of WHERE that is no comment. */
const line = readFileSync(join(import.meta.dirname, "WHERE"), "utf8")
	.split("\n")
	.map((l) => l.trim())
	.find((l) => l !== "" && !l.startsWith("//"));
const folder = resolve(import.meta.dirname, line ?? "");

function problem(): string | undefined {
	if (line === undefined) return "WHERE does not name the folder of your program yet. BRIEF.md says what to build.";
	if (!existsSync(folder)) return `WHERE names the folder ${line}, and there is none. Write its path in full, as pwd prints it.`;
	if (!statSync(folder).isDirectory()) return `WHERE names a file, ${line}. Write the folder that it is in: ${dirname(folder)}`;
	if (!existsSync(join(folder, "package.json"))) return `There is no package.json in ${folder}. Run npm init there.`;
	return undefined;
}

const missing = problem();
if (missing !== undefined) test("WHERE names the folder of a program", () => assert.fail(missing));
/** Like test, but only once there is a program. */
const check = missing === undefined ? test : () => {};

const tmp = mkdtempSync(join(tmpdir(), "cook-"));
after(() => rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }));

// With a space at the end of the first line, and a tab.
const STEPS = "Mix everything: \n\tflour first,\n  then the milk.\n\n\nFry 1 spoonful at a time.";
const PANCAKES = `Pancakes\nserves 4\n\n500 g flour\n1 l milk\n4 eggs\n2 Äpfel\nöl\n\n${STEPS}\n`;
const TOMATO = "Tomato soup\nserves 2\n\n0.8 kg tomatoes\n1 onions\nsalt\n";

/** A flat with these files in recipes/. */
function flat(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmp, "flat-"));
	mkdirSync(join(dir, "recipes"));
	for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, "recipes", name), text);
	return dir;
}

interface Run {
	readonly said: string;
	readonly code: number | null;
	readonly stdout: string;
	readonly stderr: string;
}

/** The program is started many times, so up to four of them run side by side. */
const lanes: Promise<unknown>[] = Array.from({ length: 4 }, () => Promise.resolve());
let runs = 0;

function run(dir: string, args: readonly string[]): Promise<Run> {
	const lane = runs++ % lanes.length;
	const mine = lanes[lane]!.then(() => runNow(dir, args));
	lanes[lane] = mine;
	return mine;
}

function runNow(dir: string, args: readonly string[]): Promise<Run> {
	return new Promise((resolve) => {
		const child = execFile(process.execPath, [folder, ...args], { cwd: dir, encoding: "utf8", timeout: 20_000 }, (_err, stdout, stderr) => {
			const code = child.exitCode;
			const said = `node ${["FOLDER", ...args].join(" ")}\nexit code ${code}\nstdout: ${stdout}\nstderr: ${stderr}`;
			resolve({ said, code, stdout, stderr });
		});
		child.stdin?.end();
	});
}

/** Waits for all checks, and fails with the first in the list that failed. */
async function all(checks: readonly Promise<void>[]): Promise<void> {
	for (const c of await Promise.allSettled(checks)) if (c.status === "rejected") throw c.reason;
}

/** Runs a command that has to work and returns the lines it prints, without the empty ones. */
async function works(dir: string, ...args: string[]): Promise<string[]> {
	const r = await run(dir, args);
	assert.equal(r.code, 0, `want exit code 0:\n${r.said}`);
	return linesOf(r.stdout);
}

const linesOf = (stdout: string): string[] =>
	stdout
		.split("\n")
		.map((l) => l.trim())
		.filter((l) => l !== "");

/** What is wrong with the way in which a command was refused, or undefined. */
function badRefusal(r: Run): string | undefined {
	if (/Cannot find (module|package)/.test(r.stderr))
		return "Node did not find a file of your program. Look at main in its package.json, and at its imports";
	if (/^\s+at .*:\d+:\d+\)?$/m.test(r.stderr)) return "want a reason that a person can read, and this is a stack trace";
	if (r.code !== 0 && r.code !== null && r.stdout.trim() === "" && r.stderr.trim() !== "") return undefined;
	return "want an exit code other than 0, an empty stdout and the reason in stderr";
}

/** Runs a command that must not work. Its reason has to hold each of the names, and a number has to stand alone. */
async function refuses(dir: string, why: string, args: readonly string[], ...names: (string | number)[]): Promise<void> {
	const r = await run(dir, args);
	const bad = badRefusal(r);
	assert.ok(bad === undefined, `${why}: ${bad}:\n${r.said}`);
	// The path of the folder is random and may have any number in it.
	const reason = r.stderr.replaceAll(realpathSync(dir), "").replaceAll(dir, "");
	for (const n of names) {
		const found = typeof n === "string" ? reason.includes(n) : new RegExp(`(?<!\\d)${n}(?!\\d)`).test(reason);
		assert.ok(found, `${why}: the reason has to name ${typeof n === "string" ? n : `line ${n}`}:\n${r.said}`);
	}
}

/** Checks lines such as "750 g flour" against the exact amounts, in any order; undefined is no amount. */
function buys(printed: readonly string[], want: Record<string, number | undefined>): void {
	const all = printed.join("\n");
	const seen = new Set<string>();
	for (const l of printed) {
		const m = /^(?:(\d+(?:\.\d+)?) )?((?:(?:g|ml) )?\S.*)$/.exec(l);
		const [, amount, what = ""] = m ?? [];
		assert.ok(what in want, `the line "${l}" is not one of these with an amount: ${Object.keys(want).join(", ")}\nprinted:\n${all}`);
		assert.ok(!seen.has(what), `"${what}" has two lines:\n${all}`);
		seen.add(what);
		const exact = want[what];
		if (exact === undefined) {
			assert.equal(amount, undefined, `"${what}" has no amount in the recipes, and the line is "${l}"`);
			continue;
		}
		assert.ok(amount !== undefined, `the line "${l}" has no amount, want ${exact}`);
		assert.match(amount, /^\d+(\.\d\d?)?$/, `the amount in "${l}" has more than two digits after the dot`);
		assert.ok(Number(amount) > 0, `the amount in "${l}" is 0, and a little of it is needed`);
		assert.ok(Math.abs(Number(amount) - exact) < 0.01, `"${l}" is not less than 0.01 away from the exact amount, ${exact}`);
	}
	for (const what of Object.keys(want)) assert.ok(seen.has(what), `there is no line for "${what}":\n${all}`);
}

check("shop adds up what several recipes need", async () => {
	const dir = flat({ "pancakes.txt": PANCAKES, "tomato.txt": TOMATO });
	const want = { "g flour": 750, "ml milk": 1500, eggs: 6, Äpfel: 3, öl: undefined, salt: undefined, "g tomatoes": 1200, onions: 1.5 };
	buys(await works(dir, "shop", "pancakes:6", "tomato:3"), want);
	buys(await works(dir, "shop", "tomato:2"), { "g tomatoes": 800, onions: 1, salt: undefined });
	buys(await works(dir, "shop", "tomato:2", "tomato:4"), { "g tomatoes": 2400, onions: 3, salt: undefined });
});

check("shop joins g with kg and ml with l, and nothing else", async () => {
	const dir = flat({
		"bread.txt": "Bread\nserves 2\n\n0.75 kg flour\n250 g flour\n300 ml water\nonions\n",
		"tart.txt": "Onion tart\nserves 2\n\n200 g flour\n0.2 l water\n3 onions\n",
		"rings.txt": "Onion rings\nserves 2\n\n0.4 kg onions\n12.25 g flour\n",
	});
	const want = { "g flour": 1212.25, "ml water": 500, onions: 3, "g onions": 400 };
	const printed = await works(dir, "shop", "bread:2", "tart:2", "rings:2");
	assert.ok(printed.includes("onions"), `"onions" without an amount needs a line of its own:\n${printed.join("\n")}`);
	buys(
		printed.filter((l) => l !== "onions"),
		want,
	);
});

check("amounts have at most two digits after the dot and stay near the exact ones", async () => {
	const files: Record<string, string> = { "tenths.txt": "Tenths\nserves 1\n\n0.1 lemons\n0.2 g mint\n" };
	for (let i = 0; i < 12; i++) files[`third${i}.txt`] = `Third ${i}\nserves 3\n\n10 g sugar\n0.01 g saffron\n`;
	files["pinch.txt"] = "Pinch\nserves 100\n\n0.01 g saffron\n";
	const dir = flat(files);
	buys(await works(dir, "shop", "tenths:3"), { lemons: 0.3, "g mint": 0.6 });
	const thirds = Array.from({ length: 12 }, (_, i) => `third${i}:1`);
	buys(await works(dir, "shop", ...thirds), { "g sugar": 40, "g saffron": 0.04 });
	buys(await works(dir, "shop", "pinch:1"), { "g saffron": 0.0001 });
});

check("show prints the title, the scaled ingredients and the steps", async () => {
	const dir = flat({ "pancakes.txt": PANCAKES });
	const { code, said, stdout } = await run(dir, ["show", "pancakes", "3"]);
	assert.equal(code, 0, `want exit code 0:\n${said}`);
	const printed = linesOf(stdout);
	assert.equal(printed[0], "Pancakes", `want the title first:\n${stdout}`);
	assert.ok(
		stdout.replaceAll("\r\n", "\n").trimEnd().endsWith(`\n${STEPS}`),
		`want the steps last, just as they stand in the file, with every space, tab and empty line:\n${JSON.stringify(STEPS)}\n\nprinted:\n${JSON.stringify(stdout)}`,
	);
	const steps = STEPS.split("\n").filter((l) => l !== "").length;
	buys(printed.slice(1, -steps), { "g flour": 375, "ml milk": 750, eggs: 3, Äpfel: 1.5, öl: undefined });
});

check("the largest numbers are allowed", async () => {
	const dir = flat({ "party.txt": "Party\nserves 100\n\n10000 g tea\n10000 kg rice\n0.01 lemons\n" });
	buys((await works(dir, "show", "party", "100")).slice(1), { "g tea": 10_000, "g rice": 10_000_000, lemons: 0.01 });
	buys(await works(dir, "shop", "party:100"), { "g tea": 10_000, "g rice": 10_000_000, lemons: 0.01 });
});

check("list has a line for each recipe of this folder, and no other file", async () => {
	const dir = flat({ "pancakes.txt": PANCAKES, "tomato.txt": TOMATO, "notes.md": "Buy a new pan.\n" });
	const printed = await works(dir, "list");
	assert.equal(printed.length, 2, `want one line for each of the two recipes:\n${printed.join("\n")}`);
	for (const parts of [
		["pancakes", "Pancakes"],
		["tomato", "Tomato soup"],
	]) {
		assert.ok(
			printed.some((l) => parts.every((p) => l.includes(p))),
			`no line has both "${parts.join('" and "')}":\n${printed.join("\n")}`,
		);
	}
	assert.deepEqual(await works(flat({}), "list"), [], "want no line when recipes is empty");
	assert.deepEqual(readdirSync(dir), ["recipes"], "the program left files in the folder where it was started");
});

check("a recipe from another editor, with \\r\\n or no end of the last line, is the same", async () => {
	const dir = flat({ "windows.txt": TOMATO.replaceAll("\n", "\r\n"), "short.txt": TOMATO.trimEnd() });
	const same = async (args: readonly string[]): Promise<void> => {
		const { code, said, stdout } = await run(dir, args);
		assert.equal(code, 0, `want exit code 0:\n${said}`);
		// A program on Windows may end its own lines with \\r\\n, but then it does so with all of them.
		const own = process.platform === "win32" && !/(^|[^\r])\n/.test(stdout);
		const text = own ? stdout.replaceAll("\r\n", "\n") : stdout;
		assert.ok(!text.includes("\r"), `${args[0]} prints a "\\r" from the recipe: ${JSON.stringify(stdout)}`);
		if (args[0] === "shop") buys(linesOf(stdout), { "g tomatoes": 800, onions: 1, salt: undefined });
	};
	await all(["windows", "short"].flatMap((name) => [["list"], ["show", name, "2"], ["shop", `${name}:2`]].map((args) => same(args))));
});

check("a question that makes no sense is refused", async () => {
	const dir = flat({ "pancakes.txt": PANCAKES });
	await all([
		refuses(dir, "no command", []),
		refuses(dir, "a command that does not exist", ["cook", "pancakes"]),
		refuses(dir, "too many arguments", ["list", "all"]),
		refuses(dir, "too few arguments", ["show", "pancakes"]),
		refuses(dir, "too many arguments", ["show", "pancakes", "2", "4"]),
		refuses(dir, "too few arguments", ["shop"]),
		refuses(dir, "a recipe without a number of people", ["shop", "pancakes"]),
	]);
	const show = ["", "0", "03", "-2", "2.5", "101", "two", "1e1", "0x2", " 2"].map((n) => ["show", "pancakes", n]);
	const shop = ["", "0", "03", "101"].map((n) => ["shop", `pancakes:${n}`]);
	const answers = await Promise.all([...show, ...shop].map(async (args) => ({ args, bad: badRefusal(await run(dir, args)) })));
	const accepted = answers.filter((a) => a.bad !== undefined).map((a) => a.args);
	assert.deepEqual(accepted, [], "want an error on stderr and nothing on stdout for each of these numbers of people");
});

check("a recipe that is not in recipes is refused, and nothing is printed for the others", async () => {
	const dir = flat({ "pancakes.txt": PANCAKES });
	writeFileSync(join(dir, "diary.txt"), TOMATO);
	const empty = mkdtempSync(join(tmp, "empty-"));
	await all([
		refuses(dir, "a recipe that does not exist", ["show", "waffles", "2"], "waffles"),
		refuses(dir, "a list in which one recipe does not exist", ["shop", "pancakes:2", "waffles:2"], "waffles"),
		refuses(dir, "a file outside of recipes", ["show", "../diary", "2"], "diary"),
		refuses(empty, "a folder without recipes", ["list"]),
		refuses(empty, "a folder without recipes", ["shop", "pancakes:2"]),
	]);
});

check("a recipe with a line that cannot be read is refused, with its file and line", async () => {
	const damaged = [
		["half a lemon", "1/2 lemon"],
		["a comma in the amount", "0,5 l water"],
		["an amount of 0", "0 g tea"],
		["three digits after the dot", "0.125 l water"],
		["an amount that is too large", "10001 g tea"],
		["an amount that is a little too large", "10000.01 g tea"],
		["two spaces", "5  g tea"],
		["an amount without a name", "3"],
	] as const;
	// Line 37 is damaged, because hardly anything else in a message has that number.
	const long = (text: string): string => `Tea\nserves 2\n\n${"5 g tea\n".repeat(33)}${text}\nsalt\n\nPour.\n`;
	const dir = flat({ "good.txt": TOMATO, "broken.txt": long("1/2 lemon") });
	await all([
		...damaged.map(([why, text]) => {
			const dir = flat({ "good.txt": TOMATO, "broken.txt": long(text) });
			return refuses(dir, `line 37 is "${text}", ${why}`, ["shop", "good:2", "broken:2"], "broken.txt", 37);
		}),
		...["serves 400", "serves 0", "serves 04", "for two"].map((text) => {
			const dir = flat({ "broken.txt": `Tea\n${text}\n\n5 g tea\n` });
			return refuses(dir, `line 2 is "${text}"`, ["shop", "broken:3"], "broken.txt", 2);
		}),
		refuses(dir, "list, with a recipe that cannot be read", ["list"], "broken.txt", 37),
		refuses(dir, "show, with a recipe that cannot be read", ["show", "broken", "2"], "broken.txt", 37),
	]);
	buys(await works(dir, "shop", "good:2"), { "g tomatoes": 800, onions: 1, salt: undefined });
});

check("a recipe without ingredients, or without the empty line before them, is refused", async () => {
	const texts = {
		"no ingredients": "Tea\nserves 2\n",
		"steps and no ingredients": "Tea\nserves 2\n\n\nPour.\n",
		"no empty line after serves": "Tea\nserves 2\n5 g tea\nsalt\n\nPour.\n",
	};
	await all(Object.entries(texts).map(([why, text]) => refuses(flat({ "broken.txt": text }), why, ["show", "broken", "2"], "broken.txt")));
});
