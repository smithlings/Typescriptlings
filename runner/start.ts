// What the program looks at before it runs a command, and the line that it prints while a learner waits.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO } from "./paths.ts";

export const TSC = join(REPO, "node_modules", "typescript", "bin", "tsc");

/** Whether args ask for the usage text. setup has one of its own. */
export function wantsHelp(args: readonly string[]): boolean {
	const [command] = args;
	if (command === undefined || command === "help") return true;
	return command !== "setup" && (args.includes("-h") || args.includes("--help"));
}

/** What keeps every command from working, or undefined. */
export function notReady(version = process.versions.node, timeout = process.env.TYPESCRIPTLINGS_TIMEOUT): string | undefined {
	const { engines } = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")) as { engines: { node: string } };
	const needed = Number(/\d+/.exec(engines.node)?.[0]);
	if (Number.parseInt(version, 10) < needed) return `This needs Node ${needed} or later, and this is ${version}.`;
	if (!existsSync(TSC))
		return "The packages of the course are not installed. Go to the typescriptlings folder, the one with package.json, and run: npm install";
	if (timeout !== undefined && timeout !== "" && !(Number(timeout) > 0 && Number.isFinite(Number(timeout))))
		return `TYPESCRIPTLINGS_TIMEOUT is "${timeout}". It needs a number of seconds above 0, such as 90.`;
	return undefined;
}

const STILL = "Still type-checking and testing.";
/** For work on many exercises. */
export const STILL_MANY = `${STILL} This can take a few minutes.`;

/**
 * A line such as "Checked 12 of 394", which each call of at writes over and end takes away.
 * Only a terminal shows it, on stderr, so that no file or pipe gets it.
 */
export function progress(total: number, what: string, out: Pick<NodeJS.WriteStream, "isTTY" | "write"> = process.stderr) {
	const visible = out.isTTY === true;
	let width = 0;
	const write = (text: string): void => {
		if (visible) out.write(`\r${text.padEnd(width)}`);
		width = text.length;
	};
	return {
		visible,
		at: (n: number): void => write(`${what} ${n} of ${total}. Ctrl+C to quit.`),
		end(): void {
			if (width === 0) return;
			write("");
			if (visible) out.write("\r");
		},
	};
}

/** Does the work, and prints one line to stderr if it is not done after so many milliseconds. */
export async function sayIfSlow<T>(work: () => Promise<T>, line = STILL, after = 10_000): Promise<T> {
	const timer = setTimeout(() => console.error(line), after);
	try {
		return await work();
	} finally {
		clearTimeout(timer);
	}
}
