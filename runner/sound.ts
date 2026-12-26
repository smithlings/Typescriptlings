// `verify sound`: the other sound designs in solutions/<name>/testdata/sound/
// must pass, so that no test refuses code only because it is written another way.
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { styleText } from "node:util";
import { exercisesIn, tidy } from "./check.ts";
import { filesUnder, isTest, nameOf, readOptional, solutionOf, tsFiles } from "./paths.ts";
import { stageCount } from "./stages.ts";
import { lines } from "./text.ts";
import { runWith } from "./wrong.ts";

/** What a sound design says about itself in its first line. */
export interface Design {
	/** How it differs from the solution. */
	differs: string;
	/** The last stage it goes to, when that is not the last one there is. */
	upTo?: number;
}

/** Reads `// Sound: ...` or `// Sound up to stage 2: ...` from the first line, or undefined. */
export function designOf(text: string): Design | undefined {
	const m = /\bSound(?: up to stage (\d+))?: +(\S.*)/.exec(lines(text)[0] ?? "");
	if (m === null) return undefined;
	return m[1] === undefined ? { differs: m[2]! } : { differs: m[2]!, upTo: Number(m[1]) };
}

/** What the design says, and what is wrong with its files. */
async function read(dir: string, solution: string, design: string, isDirectory: boolean): Promise<{ design?: Design; problems: string[] }> {
	if (!isDirectory) return { problems: ["a design is a directory of its own under testdata/sound/"] };
	const tests = (await tsFiles(solution)).filter(isTest);
	if (tests.length === 0) return { problems: ["the exercise has no tests to run on it"] };
	const problems: string[] = [];
	let found: Design | undefined;
	for (const f of await filesUnder(design)) {
		if (isTest(f)) {
			const given = await readOptional(join(dir, f));
			if (given !== undefined && given === (await readOptional(join(solution, f)))) {
				problems.push(`${f} is a test the learner does not write, leave it out`);
			}
		}
		found ??= designOf((await readOptional(join(design, f))) ?? "");
	}
	if (found === undefined)
		return { problems: [...problems, 'no file starts with a comment "// Sound: <how it differs from our solution>"'] };
	const stages = stageCount(tests);
	if (found.upTo !== undefined && (found.upTo < 1 || found.upTo >= stages)) {
		problems.push(`it goes up to stage ${found.upTo}, and the exercise has ${stages}`);
	}
	return { design: found, problems };
}

/** Runs every sound design, or those of one chapter or exercise, one at a time. */
export async function verifySound(only?: string): Promise<boolean> {
	let count = 0;
	let bad = 0;
	for (const dir of await exercisesIn("exercises", only)) {
		if ((await filesUnder(join(dir, "testdata", "sound"))).length > 0) {
			bad++;
			console.log(styleText("red", `✗ ${nameOf(dir)}: testdata/sound belongs in solutions/, here the learner sees it`));
		}
		const solution = solutionOf(dir);
		const sound = join(solution, "testdata", "sound");
		const all = await readdir(sound, { withFileTypes: true }).catch(() => []);
		for (const entry of all.sort((a, b) => (a.name < b.name ? -1 : 1))) {
			count++;
			const label = `${nameOf(dir)}/testdata/sound/${entry.name}`;
			const { design, problems } = await read(dir, solution, join(sound, entry.name), entry.isDirectory());
			if (design !== undefined && problems.length === 0) {
				const result = await runWith(solution, join(sound, entry.name), design.upTo);
				if (result !== undefined) {
					const why = result.failed === "types" ? "does not type-check" : "is refused by the tests";
					problems.push(`${why}:\n${tidy(result.output)}`);
				}
			}
			if (problems.length > 0) bad++;
			for (const p of problems) console.log(styleText("red", `✗ ${label}: ${p}`));
			if (problems.length === 0) console.log(`${styleText("green", "✓")} ${label} is accepted`);
		}
	}
	console.log(
		bad === 0
			? styleText("green", `verify sound: all ${count} sound designs are accepted.`)
			: styleText("red", `verify sound: ${bad} problems with ${count} sound designs.`),
	);
	return bad === 0;
}
