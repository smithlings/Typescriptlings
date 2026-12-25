// `verify paths`: every exercise that a guide, a README, a header, a hint, an
// answer or a key names has to exist. Renumbering a chapter breaks such names.
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { styleText } from "node:util";
import { currentPack } from "./pack.ts";
import { filesUnder, inRepo, REPO, ROOT, readOptional } from "./paths.ts";
import { lines } from "./text.ts";

/** The exercises of each chapter, by the name of the chapter. Those of the current pack stand under its name. */
export type Chapters = ReadonlyMap<string, readonly string[]>;

const TREES = ["exercises", "solutions", "drills"];

// 03_loops, 03_loops/02, 03_loops/02_entries/HINTS.md, all with or without
// exercises/ in front. 10_000 and the end of a longer path do not look like it.
const NAME = /(?<![\w./-])(?:\.\.?\/)*(?:(exercises|solutions|drills)\/)?(\d\d_[a-z]\w*)((?:\/[\w.-]+)*)/g;

export async function chaptersIn(root: string): Promise<Chapters> {
	const numbered = async (dir: string): Promise<string[]> => {
		const entries = await readdir(dir, { withFileTypes: true });
		return entries.filter((e) => e.isDirectory() && /^\d\d_/.test(e.name)).map((e) => e.name);
	};
	const out = new Map<string, string[]>();
	for (const chapter of await numbered(join(root, "exercises"))) out.set(chapter, await numbered(join(root, "exercises", chapter)));
	return out;
}

/** What a reader sees as text: the whole line of a document, and only the comment in code. */
function prose(file: string, line: string): string {
	if (file.endsWith(".md")) return line;
	if (/^\s*\/?\*/.test(line)) return line;
	const at = line.indexOf("//");
	return at < 0 ? "" : line.slice(at + 2);
}

/** Where an exercise with the same idea is now, for the message. */
function moved(name: string, chapters: Chapters): string {
	const idea = name.slice(3);
	const found = [...chapters].flatMap(([c, names]) => names.filter((n) => n.slice(3) === idea).map((n) => `${c}/${n}`));
	return found.length === 1 ? ` (there is ${found[0]})` : "";
}

/** The names in one file that no chapter and no exercise has, with their line. */
export function deadPaths(root: string, file: string, text: string, chapters: Chapters): string[] {
	const parts = file.split("/");
	const pack = currentPack()?.name;
	const own = pack ?? (TREES.includes(parts[0]!) && chapters.has(parts[1]!) ? parts[1] : undefined);
	const problems: string[] = [];
	lines(text).forEach((raw, i) => {
		const line = prose(file, raw);
		const found = [...line.matchAll(NAME)];
		// A name alone belongs to this chapter or to one that the same line names.
		const near = [own, ...found.map((m) => m[2]!)].filter((c) => c !== undefined && chapters.has(c)) as string[];
		const here = near.length > 0 ? near : [...chapters.keys()];
		for (const m of found) {
			const [whole, tree, first, tail] = m as unknown as [string, string | undefined, string, string];
			const path = tail
				.replace(/\.+$/, "")
				.split("/")
				.filter((p) => p !== "");
			// A file such as 01_create.sql.
			if (tail === "" && /^\.\w/.test(line.slice(m.index + whole.length))) continue;
			let chapter = chapters.has(first) ? first : undefined;
			let exercise: string | undefined;
			if (chapter === undefined) {
				chapter = here.find((c) => chapters.get(c)!.includes(first));
				exercise = first;
			} else if (/^\d\d(_\w+)?$/.test(path[0] ?? "")) {
				const wanted = path.shift()!;
				exercise = chapters.get(chapter)!.find((n) => n === wanted || n.slice(0, 2) === wanted);
				if (exercise === undefined) chapter = undefined;
			}
			const trees = tree === undefined ? TREES : [tree];
			const top = (t: string): string =>
				chapter === pack ? join(root, "extras", chapter!, t, exercise!) : join(root, t, chapter!, exercise ?? "");
			if (chapter !== undefined && (path.length === 0 || trees.some((t) => existsSync(join(top(t), ...path))))) continue;
			const name = whole.replace(/\.+$/, "");
			problems.push(`${file}:${i + 1}: ${name} does not exist${moved(name.match(/\d\d_[a-z]\w*(?!.*\d\d_[a-z])/)![0], chapters)}`);
		}
	});
	return problems;
}

export async function verifyPaths(only = ""): Promise<boolean> {
	const chapters = new Map(await chaptersIn(REPO));
	const pack = currentPack()?.name; // its texts may name the core too
	if (pack !== undefined) chapters.set(pack, await readdir(join(ROOT, "exercises")));
	const files: string[] = [];
	for (const tree of TREES) {
		for (const f of await filesUnder(join(ROOT, tree))) {
			if (f.startsWith(only) && /\.(md|m?ts)$/.test(f) && !f.includes("node_modules/")) files.push(`${tree}/${f}`);
		}
	}
	if (files.length === 0) throw new Error(`no chapter or exercise starts with "${only}"`);
	if (only === "") files.push("README.md", ...(await filesUnder(join(ROOT, "guides"))).map((f) => `guides/${f}`));
	const problems: string[] = [];
	for (const f of files) {
		const path = join(ROOT, f);
		problems.push(...deadPaths(REPO, inRepo(path), (await readOptional(path)) ?? "", chapters));
	}
	for (const p of problems) console.log(styleText("red", `✗ ${p}`));
	console.log(
		problems.length === 0
			? styleText("green", `verify paths: every exercise named in ${files.length} files exists.`)
			: styleText("red", `verify paths: ${problems.length} names of exercises do not exist.`),
	);
	return problems.length === 0;
}
