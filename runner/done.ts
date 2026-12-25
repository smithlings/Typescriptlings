// Checks on the header comment of an exercise: the `Done when:` paragraph
// names what the tests use, and the solution carries the same header.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { BRIEF, isTest, MARKER, readOptional, readSources, tsFiles } from "./paths.ts";
import { lines } from "./text.ts";

/** The names a test file imports from the exercise's own modules ("./x.ts"); "../" paths leave the exercise. */
export function importedNames(test: string): string[] {
	const names: string[] = [];
	const re = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["']\.\/[^"']*["']/g;
	for (const m of test.matchAll(re)) {
		for (const part of m[1]!.split(",")) {
			const name = part
				.trim()
				.replace(/^type\s+/, "")
				.split(/\s+as\s+/)[0]!
				.trim();
			if (name !== "") names.push(name);
		}
	}
	return names;
}

/** The text of every `// Done when:` paragraph in a source, without the comment marks. */
export function doneWhen(source: string): string {
	const out: string[] = [];
	let inside = false;
	for (const line of lines(source)) {
		const t = line.trim();
		const text = t.startsWith("//") ? t.replace(/^\/\/\s?/, "") : undefined;
		if (text === undefined || text.trim() === "") inside = false;
		else if (text.includes("Done when:")) inside = true;
		if (inside && text !== undefined) out.push(text);
	}
	return out.join("\n");
}

/** True when name appears as a word inside a `backticked` span of text. */
export const mentions = (text: string, name: string): boolean =>
	[...text.matchAll(/`([^`]*)`/g)].some((m) => new RegExp(`(^|[^\\w$])${name.replace(/\$/g, "\\$")}($|[^\\w$])`).test(m[1]!));

/** Problems with the Done when: paragraphs of an exercise directory. */
export async function doneProblems(dir: string): Promise<string[]> {
	const brief = await readOptional(join(dir, BRIEF));
	if (brief !== undefined) return brief.includes("Done when:") ? [] : [`${BRIEF} has no "Done when:" line`];
	const sources = await readSources(dir);
	// Where the learner writes the test (14_testing), the header sits in the
	// test file that carries the marker, so read those too.
	const texts = [...sources.values()];
	for (const f of await tsFiles(dir)) {
		if (!isTest(f)) continue;
		const t = await readFile(join(dir, f), "utf8");
		if (t.includes(MARKER)) texts.push(t);
	}
	const text = texts.map(doneWhen).join("\n");
	if (text === "") return ["no `Done when:` paragraph"];
	const used = new Set<string>();
	for (const f of await tsFiles(dir)) if (isTest(f)) for (const n of importedNames(await readFile(join(dir, f), "utf8"))) used.add(n);
	return [...used]
		.sort()
		.filter((n) => !mentions(text, n))
		.map((n) => `\`Done when:\` does not name \`${n}\``);
}

/** The leading block of // lines of a source, after the marker and its blank line. */
export function header(source: string): string {
	const all = lines(source);
	let i = 0;
	if (all[0]?.trim() === MARKER) i = all[1]?.trim() === "" ? 2 : 1;
	const out: string[] = [];
	for (; i < all.length && all[i]!.trim().startsWith("//"); i++) out.push(all[i]!);
	return out.join("\n");
}

/** Problems with the headers of the exercise's marked files against the solution's. */
export async function headerProblems(exercise: string, solution: string): Promise<string[]> {
	const problems: string[] = [];
	// The brief takes the place of a header.
	const brief = await readOptional(join(exercise, BRIEF));
	if (brief !== undefined && brief !== (await readOptional(join(solution, BRIEF)))) {
		problems.push(`${BRIEF}: the solution's brief differs from the exercise's`);
	}
	const theirs = await readSources(solution);
	for (const [f, text] of await readSources(exercise)) {
		if (!text.includes(MARKER)) continue;
		const sol = theirs.get(f);
		if (header(text) === "") problems.push(`${f} has no header comment`);
		else if (sol === undefined) problems.push(`${f} has no solution`);
		else if (header(text) !== header(sol)) problems.push(`${f}: the solution's header differs from the exercise's`);
	}
	return problems;
}
