// Runs the programs that setup needs, and shows them as commands.
import { spawn } from "node:child_process";
import { basename, join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { REPO } from "./paths.ts";
import { lines } from "./text.ts";

export interface CommandOptions {
	env?: Record<string, string>;
	signal?: AbortSignal;
	/** What the program reads. */
	input?: string;
}

/** Runs a program in the folder of the repo and returns its output. The error has the last lines of that and of its messages. */
export async function command(program: string, args: string[], { env, signal, input }: CommandOptions = {}): Promise<string> {
	// Variables such as PGPORT and PGSERVICE point to a database of the learner.
	const ours = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^PG/i.test(name)));
	// On Windows it is npm.cmd, which only a shell starts. Node warns when a shell gets a list of arguments,
	// so it gets one line. Nothing in the arguments for npm needs quotes.
	const inShell = process.platform === "win32" && program === "npm";
	const child = spawn(inShell ? [program, ...args].join(" ") : program, inShell ? [] : args, {
		cwd: REPO,
		env: { ...ours, ...env },
		stdio: ["pipe", "pipe", "pipe"],
		shell: inShell,
	});
	child.stdin.on("error", () => {}); // it may end without reading
	child.stdin.end(input);
	let out = "";
	let all = "";
	child.stdout.setEncoding("utf8").on("data", (part: string) => {
		out += part;
		all += part;
	});
	child.stderr.setEncoding("utf8").on("data", (part: string) => (all += part));
	const closed = new Promise<void>((resolve) => child.once("close", () => resolve()));
	let kill: NodeJS.Timeout | undefined;
	const onAbort = (): void => {
		child.kill("SIGINT"); // initdb cleans up after itself
		kill = setTimeout(() => child.kill("SIGKILL"), 5000);
	};
	signal?.addEventListener("abort", onAbort);
	if (signal?.aborted) onAbort();
	try {
		const how = await new Promise<string | number>((resolve, reject) => {
			child.once("error", reject);
			child.once("exit", (code, name) => resolve(code ?? name ?? "unknown"));
		});
		// The server that pg_ctl starts may keep the output open.
		await Promise.race([closed, pause(1000, undefined, { ref: false })]);
		if (how === 0) return out;
		const last = lines(all.trim()).slice(-8).join("\n");
		throw new Error(`${basename(program)}: ${typeof how === "number" ? `exit code ${how}` : `stopped by ${how}`}\n${last}`);
	} finally {
		clearTimeout(kill);
		signal?.removeEventListener("abort", onAbort);
		child.stdout.destroy();
		child.stderr.destroy();
	}
}

/** A command as a learner can paste it. */
export const line = (program: string, args: string[]): string =>
	[program.replaceAll("\\", "/"), ...args].map((word) => (word === "" || /[ \t'"{}$*;&|<>()]/.test(word) ? `'${word}'` : word)).join(" ");

/** A program of Postgres in the folder dir. */
export const exe = (dir: string, name: string): string => join(dir, process.platform === "win32" ? `${name}.exe` : name);

export const inPosix = (path: string): string => path.replaceAll("\\", "/");
