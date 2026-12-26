// Sound: each setting is a function that returns a value or throws, and one place collects the texts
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

function port(raw = "8080"): number {
	if (!/^[0-9]{1,5}$/.test(raw) || Number(raw) > 65535) throw new Error("must be a port, 0 to 65535");
	return Number(raw);
}

function address(raw?: string): string {
	if (raw === undefined) throw new Error("is missing");
	if (!["http:", "https:"].includes(URL.parse(raw)?.protocol ?? "")) throw new Error("must be an http or https address");
	return raw;
}

function secret(path?: string): string {
	if (path === undefined) throw new Error("is missing");
	let text = "";
	try {
		text = readFileSync(path, "utf8").trim();
	} catch {}
	if (text === "") throw new Error("must be the path of a file with the key in it");
	return text;
}

export function loadConfig(env: Env): Config {
	const problems: string[] = [];
	const read = <T>(name: string, parse: (raw?: string) => T): T | undefined => {
		try {
			return parse(env[name] || undefined);
		} catch (err) {
			problems.push(`${name} ${(err as Error).message}`);
			return undefined;
		}
	};
	const config = { port: read("PORT", port), harbourUrl: read("HARBOUR_URL", address), paymentKey: read("PAYMENT_KEY_FILE", secret) };
	if (problems.length > 0) throw new ConfigError(problems);
	return config as Config;
}
