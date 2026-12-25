// Builds the git histories of exercises 14 and 15. Dates and names are fixed, so the hashes
// are the same on every run.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

/** The content of files by name. Undefined deletes the file. */
export type Files = Record<string, string | undefined>;

export class Repo {
	readonly dir = mkdtempSync(join(tmpdir(), "history-"));
	#when = Date.UTC(2026, 4, 4, 9);

	constructor() {
		this.git("init", "-q", "-b", "main");
	}

	/** Runs git and returns what it prints. A conflict is an error unless mayFail is set. */
	git(...args: string[]): string {
		const { ok, output } = this.try(...args);
		if (!ok) throw new Error(`git ${args.join(" ")}: ${output}`);
		return output;
	}

	try(...args: string[]): { ok: boolean; output: string } {
		const when = new Date(this.#when).toISOString();
		const env = {
			...process.env,
			GIT_CONFIG_GLOBAL: "/dev/null",
			GIT_CONFIG_SYSTEM: "/dev/null",
			GIT_AUTHOR_NAME: "Dana",
			GIT_AUTHOR_EMAIL: "dana@example.com",
			GIT_AUTHOR_DATE: when,
			GIT_COMMITTER_NAME: "Dana",
			GIT_COMMITTER_EMAIL: "dana@example.com",
			GIT_COMMITTER_DATE: when,
		};
		const { status, stdout, stderr } = spawnSync("git", args, { cwd: this.dir, env, encoding: "utf8" });
		return { ok: status === 0, output: stdout + stderr };
	}

	write(files: Files): void {
		for (const [name, text] of Object.entries(files)) {
			if (text === undefined) rmSync(join(this.dir, name));
			else writeFileSync(join(this.dir, name), text);
		}
	}

	/** Writes the files and commits them. Without a subject it finishes a merge. */
	commit(subject: string | undefined, files: Files): void {
		this.#when += 7 * 3_600_000;
		this.write(files);
		this.git("add", "-A");
		this.git("commit", "-q", ...(subject === undefined ? ["--no-edit"] : ["-m", subject]));
	}

	bundle(out: string): void {
		mkdirSync(dirname(out), { recursive: true });
		this.git("bundle", "create", "-q", out, "--all");
		rmSync(this.dir, { recursive: true });
	}
}

/** The text with one part replaced, which has to be in it once. */
export function change(text: string, from: string, to: string): string {
	if (text.split(from).length !== 2) throw new Error(`not in the text once: ${from}`);
	return text.replace(from, () => to);
}

/** Writes a stored answer: its bundle, and a doc.ts with the note that the runner reads. */
export function answer(dir: string, note: string, repo: Repo): void {
	repo.bundle(join(dir, "result.bundle"));
	writeFileSync(join(dir, "doc.ts"), `${note}\nexport {};\n`);
}
