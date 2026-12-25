// Builds the histories of this exercise: the one the learner gets with its change.diff, our
// solution, and the stored wrong and sound answers. Run it with node, then copy
// history.bundle and change.diff to the testdata of the exercise.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { answer, change, Repo } from "../../_kit/repo.ts";

const here = join(import.meta.dirname, "..");

const queueOld = `// Prints how long everybody in the karaoke queue has to wait.
import { readFileSync } from "node:fs";

// Turns a length such as 3:50 into minutes.
const minutes = (length: string): number => Number(length.replace(":", "."));

// queue.txt has one line for each singer, in the order in which they sing:
// first the length of the song in minutes and seconds, then the name.
const lines = readFileSync("queue.txt", "utf8").trim().split("\\n");

// The first one sings at once. Everybody else waits for all the songs before.
let wait = 0;
for (const line of lines) {
	const [length = "", name = ""] = line.split(" ");
	console.log(\`\${name} sings in \${Math.floor(wait)} minutes\`);
	wait += minutes(length);
}
`;
const time = `// Turns a length such as 3:50 into minutes. The part after the colon is seconds.
export function minutes(length: string): number {
	const [min, sec] = length.split(":").map(Number);
	return (min ?? 0) + (sec ?? 0) / 60;
}
`;
const queueFixed = change(
	change(
		queueOld,
		'// Turns a length such as 3:50 into minutes.\nconst minutes = (length: string): number => Number(length.replace(":", "."));\n\n',
		"",
	),
	'"node:fs";\n',
	'"node:fs";\nimport { minutes } from "./time.ts";\n',
);
const withOnly = (text: string): string =>
	change(
		change(text, "let wait = 0;\n", 'let wait = 0;\nconst only = process.argv[2] === "--only" ? process.argv[3] : undefined;\n'),
		"\tconsole.log(",
		"\tif (only === undefined || only === name) console.log(",
	);
const debug = (text: string): string => change(text, "let wait = 0;\n", 'let wait = 0;\nconsole.log("DEBUG", process.argv);\n');
const queueBoth = withOnly(queueFixed);

/** The history that the learner gets. */
function given(): Repo {
	const r = new Repo();
	r.commit("Print how long the singers wait", {
		".gitattributes": "* text=auto eol=lf\n",
		"package.json": '{ "type": "module" }\n',
		"queue.ts": queueOld,
		"queue.txt": "3:50 Mia\n3:40 Tom\n4:20 Zoe\n",
	});
	r.commit("Add Ida and Leo to the queue", { "queue.txt": "3:50 Mia\n3:40 Tom\n4:20 Zoe\n4:35 Ida\n3:10 Leo\n" });
	r.commit("Explain the script", { "README.md": "# karaoke\n\n`node queue.ts` prints how long everybody waits.\n" });
	return r;
}

const FIX = "Count the seconds of a song as seconds";
const OPTION = "Print one singer with --only";

/** Our solution, or a variant of it. */
function split(...commits: [string, Record<string, string>][]): Repo {
	const r = given();
	for (const [subject, files] of commits) r.commit(subject, files);
	return r;
}

given().bundle(join(here, "testdata/history.bundle"));
const r = given();
r.write({ "queue.ts": debug(queueBoth), "time.ts": time });
r.git("add", "-N", "time.ts");
writeFileSync(join(here, "testdata/change.diff"), r.git("-c", "core.abbrev=7", "diff"));

split([FIX, { "queue.ts": queueFixed, "time.ts": time }], [OPTION, { "queue.ts": queueBoth }]).bundle(join(here, "result.bundle"));

const amended = given();
amended.write({ "queue.ts": queueFixed, "time.ts": time });
amended.git("add", "-A");
amended.git("commit", "-q", "--amend", "--no-edit");
amended.commit(OPTION, { "queue.ts": queueBoth });

const RUNS = "every new commit runs in a fresh clone";
const ALONE = "one commit has the repair and nothing of --only";
const BOTH = "the last commit has the repair and --only";
const DEBUG = "no new commit has the DEBUG line";
const wrong: Record<string, [what: string, caught: string, repo: Repo]> = {
	new_file_too_late: [
		"commits the import, and the new file only with the next commit",
		RUNS,
		split([FIX, { "queue.ts": queueFixed }], [OPTION, { "queue.ts": queueBoth, "time.ts": time }]),
	],
	new_file_forgotten: [
		"commits with -a, which leaves out the new file, so it runs only on this computer",
		RUNS,
		split([FIX, { "queue.ts": queueFixed }], [OPTION, { "queue.ts": queueBoth }]),
	],
	one_commit: [
		"puts the whole change into one commit",
		ALONE,
		split(["Repair the waits, add --only", { "queue.ts": queueBoth, "time.ts": time }]),
	],
	split_by_file: [
		"makes one commit for each file, and the repair comes with --only",
		ALONE,
		split(["Add time.ts", { "time.ts": time }], ["Use it, and add --only", { "queue.ts": queueBoth }]),
	],
	option_first: [
		"commits --only before the repair, so nobody can have the repair alone",
		ALONE,
		split([OPTION, { "queue.ts": withOnly(queueOld) }], [FIX, { "queue.ts": queueBoth, "time.ts": time }]),
	],
	keeps_debug: [
		"commits the DEBUG line with the option",
		DEBUG,
		split([FIX, { "queue.ts": queueFixed, "time.ts": time }], [OPTION, { "queue.ts": debug(queueBoth) }]),
	],
	debug_removed_later: [
		"commits the DEBUG line and removes it with one more commit",
		DEBUG,
		split(
			[FIX, { "queue.ts": queueFixed, "time.ts": time }],
			[OPTION, { "queue.ts": debug(queueBoth) }],
			["Remove the DEBUG line", { "queue.ts": queueBoth }],
		),
	],
	only_the_repair: ["commits the repair and never the option", BOTH, split([FIX, { "queue.ts": queueFixed, "time.ts": time }])],
	same_message: [
		"gives both commits the same first line",
		"every new commit has a first line of its own",
		split(["Change the queue", { "queue.ts": queueFixed, "time.ts": time }], ["Change the queue", { "queue.ts": queueBoth }]),
	],
	rewrites_an_old_one: ["puts the repair into the last old commit with --amend", "every old commit is still in the history", amended],
	nothing_committed: ["hands in the clone without a commit", ALONE, given()],
};
for (const [slug, [what, caught, repo]] of Object.entries(wrong)) {
	answer(join(here, "wrong", slug), `// Wrong: ${what}\n// Caught by: ${caught}`, repo);
}

answer(
	join(here, "testdata/sound/file_first"),
	"// Sound: adds time.ts in a commit of its own, before anything imports it",
	split(["Add minutes that knows seconds", { "time.ts": time }], [FIX, { "queue.ts": queueFixed }], [OPTION, { "queue.ts": queueBoth }]),
);
const branches = given();
branches.git("switch", "-q", "-c", "only");
branches.commit(OPTION, { "queue.ts": withOnly(queueOld) });
branches.git("switch", "-q", "main");
branches.commit(FIX, { "queue.ts": queueFixed, "time.ts": time });
branches.git("merge", "-q", "--no-edit", "only");
answer(join(here, "testdata/sound/two_branches"), "// Sound: has the repair and the option on a branch each, and merges them", branches);
