// Wrong: the text is clean, and the cause next to it still has the path
// Caught by: a value that somebody has set is never in the error
import { readFileSync } from "node:fs";

export interface Config {
	readonly port: number;
	/** The service that knows when the ferries leave. */
	readonly harbourUrl: string;
	readonly paymentKey: string;
}

export type Env = Readonly<Record<string, string | undefined>>;

export class ConfigError extends Error {
	override name = "ConfigError";
	readonly problems: readonly string[];

	constructor(problems: readonly string[]) {
		super(problems.join("; "));
		this.problems = problems;
	}
}

export function loadConfig(env: Env): Config {
	const { PORT, HARBOUR_URL, PAYMENT_KEY_FILE } = env;
	const problems: string[] = [];
	const causes: unknown[] = [];

	const rawPort = PORT || "8080";
	const port = Number(rawPort);
	if (!/^\d+$/.test(rawPort) || port > 65535) problems.push("PORT must be a whole number from 0 to 65535, in digits");

	const harbourUrl = HARBOUR_URL ?? "";
	if (harbourUrl === "") problems.push("HARBOUR_URL is not set. It is the address of the harbour service");
	else if (!/^https?:$/.test(URL.parse(harbourUrl)?.protocol ?? "")) problems.push("HARBOUR_URL must begin with http:// or https://");

	const paymentKey = readKey(PAYMENT_KEY_FILE ?? "", problems, causes);

	if (problems.length > 0) throw Object.assign(new ConfigError(problems), { cause: causes[0] });
	return { port, harbourUrl, paymentKey };
}

function readKey(file: string, problems: string[], causes: unknown[]): string {
	if (file === "") {
		problems.push("PAYMENT_KEY_FILE is not set. It is the path of the file with the key for payments");
		return "";
	}
	try {
		const key = readFileSync(file, "utf8").trim();
		if (key === "") problems.push("PAYMENT_KEY_FILE names a file without a key in it");
		return key;
	} catch (err) {
		causes.push(err);
		// The message of this error has the path in it. If somebody has put the key itself there, that is the key.
		problems.push(`PAYMENT_KEY_FILE must be the path of a file that can be read (${(err as NodeJS.ErrnoException).code})`);
		return "";
	}
}
