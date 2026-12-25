// Opens the result.bundle of an exercise in a temporary folder. It never looks at the
// course's own repo, and it leaves out the settings that git has on this computer.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export interface Commit {
	hash: string;
	/** The first line of the message. */
	subject: string;
}

/** How a commit is named in a failure. */
export const show = (c: Commit): string => `${c.hash.slice(0, 7)} "${c.subject}"`;

/** Ends a failure that a commit made after the bundle can have repaired. */
export const HAND_IN = "If you have committed since, hand in again: the bundle does not follow your clone";

/** The environment without variables such as GIT_DIR and NODE_OPTIONS. */
const plainEnv = (): NodeJS.ProcessEnv => Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(GIT|NODE)_/.test(name)));

export class History {
	readonly #dir: string;
	readonly #env: NodeJS.ProcessEnv;
	/** The learner's last commit. HEAD moves with every checkout. */
	readonly #tip: string;

	/** Clones result.bundle. The commits of testdata/history.bundle go under refs/course/. */
	constructor(exercise: string) {
		const result = join(exercise, "result.bundle");
		if (!existsSync(result)) {
			throw new Error(
				"no result.bundle yet: commit in the clone, then hand in with the last command in doc.ts. Run it in the course's folder, because $PWD stands for the folder you are in",
			);
		}
		const temp = mkdtempSync(join(tmpdir(), "result-"));
		process.on("exit", () => rmSync(temp, { recursive: true, force: true, maxRetries: 3 }));
		const settings = join(temp, "settings");
		// Without this, fetch leaves a process behind that still writes while the folder is deleted.
		writeFileSync(settings, "[maintenance]\n\tauto = false\n[gc]\n\tauto = 0\n");
		this.#env = {
			...plainEnv(),
			HOME: temp,
			XDG_CONFIG_HOME: temp,
			GIT_CONFIG_GLOBAL: settings,
			GIT_CONFIG_NOSYSTEM: "1",
			GIT_ATTR_NOSYSTEM: "1",
			LC_ALL: "C",
		};
		this.#dir = temp;
		const heads = this.#run("git", ["bundle", "list-heads", result]);
		if (!heads.ok) throw new Error(`git cannot read result.bundle: ${heads.output}`);
		if (!heads.output.includes(" HEAD")) {
			throw new Error(
				`result.bundle does not say which commit is your last one. Create it again, with --all at the end. It holds:\n${heads.output}`,
			);
		}
		const clone = join(temp, "clone");
		const cloned = this.#run("git", ["clone", "-q", "-n", result, clone]);
		if (!cloned.ok)
			throw new Error(
				`git cannot clone result.bundle. Create it again with the last command in doc.ts, exactly as it is there. git says:\n${cloned.output}`,
			);
		this.#dir = clone;
		this.#git("fetch", "-q", join(exercise, "testdata", "history.bundle"), "+refs/heads/*:refs/course/*");
		this.#tip = this.#git("rev-parse", "HEAD");
		if (!this.#run("git", ["merge-base", this.#tip, "refs/course/main"]).ok) {
			throw new Error(
				"result.bundle comes from another repo, because none of the old commits is in it: run the last command in doc.ts exactly as it is there, with git -C and the folder of your clone",
			);
		}
	}

	#run(program: string, args: string[]): { ok: boolean; output: string } {
		const { status, stdout, stderr, error } = spawnSync(program, args, { cwd: this.#dir, env: this.#env, encoding: "utf8" });
		if (error !== undefined) throw new Error(`${program} does not start, and this exercise needs it`, { cause: error });
		return { ok: status === 0, output: `${stdout}${stderr}`.trim() };
	}

	#git(...args: string[]): string {
		const { ok, output } = this.#run("git", args);
		if (!ok) throw new Error(`git ${args.join(" ")}: ${output}`);
		return output;
	}

	/** The commits that git log finds, oldest first. */
	commits(...which: string[]): Commit[] {
		const out = this.#git("log", "--reverse", "--topo-order", "--format=%H %s", ...which);
		return out === "" ? [] : out.split("\n").map((l) => ({ hash: l.slice(0, 40), subject: l.slice(41) }));
	}

	last(): Commit {
		return this.commits("-1", this.#tip)[0]!;
	}

	/** The commits of this branch, as it was given, that are not in the learner's history. */
	missing(branch: string): Commit[] {
		return this.commits(`refs/course/${branch}`, "--not", this.#tip);
	}

	/** The commits that the learner added. Throws when there are none. */
	added(): Commit[] {
		const added = this.commits(this.#tip, "--not", "refs/course/main");
		if (added.length > 0) return added;
		throw new Error(
			`result.bundle has the old commits and no new one. Changes in the files are not in it until you commit them. ${HAND_IN}`,
		);
	}

	/** Runs a script in the files of this commit, and of no other. */
	node(c: Commit, ...args: string[]): { ok: boolean; output: string } {
		this.#git("checkout", "-q", "--force", c.hash);
		const { ok, output } = this.#run(process.execPath, args);
		const lost = /Cannot find module '[^']*?([^/\\']+)' imported from/.exec(output)?.[1];
		if (lost !== undefined) {
			const later = this.commits("--all", "--", lost)[0];
			const where = later === undefined ? "No commit has that file" : `That file comes with ${show(later)}`;
			return { ok, output: `it imports ${lost}, which is not in this commit. ${where}` };
		}
		const thrown = ok ? undefined : /^\w*Error\b.*$/m.exec(output)?.[0];
		return { ok, output: thrown ?? output };
	}

	/** The first script of this commit with the text in it. */
	holds(c: Commit, text: string): string | undefined {
		this.#git("checkout", "-q", "--force", c.hash);
		return readdirSync(this.#dir).find((f) => f.endsWith(".ts") && readFileSync(join(this.#dir, f), "utf8").includes(text));
	}
}

const opened = new Map<string, History | undefined>();

/** The history in the result.bundle of this exercise, opened once. */
export function openResult(exercise: string): History {
	if (!opened.has(exercise)) {
		opened.set(exercise, undefined);
		opened.set(exercise, new History(exercise));
	}
	const history = opened.get(exercise);
	if (history === undefined) throw new Error("result.bundle could not be opened, see the first failure");
	return history;
}
