// This program sells tickets for a ferry. The people who run it start it with three settings, and
// one of them leads to a secret, the key for taking payments.
//
// For three weeks it took no money. Somebody had misspelled the name of a setting, and the program had
// started with a test key, without a word. When that was found, the log showed the real key: it had
// been written into the wrong setting, and the error message had repeated it.
//
// 33_on_your_own/02_ready_to_run has settings too, and also names every wrong one at once. New here
// is the secret. It is in a file, and the setting only says where. The README of the pack
// (extras/deploy/README.md) says why, in "Settings and secrets". main.ts is finished: it prints what
// `ConfigError` has in `problems`, and ends with code 1.
//
// Ask yourself: What can be in a setting when somebody has made a mistake?
//
// Done when: `loadConfig` returns the settings from an `Env`, or throws one `ConfigError` for all that is
// wrong in it:
//  - PORT is a whole number from 0 to 65535, in digits only. Not set, it is 8080.
//  - HARBOUR_URL is an http or https address. It has to be set, and is returned as it was given.
//  - PAYMENT_KEY_FILE is the path of the file with the key. It has to be set. The key comes without the
//    white space around it. A file that cannot be read, or has no key in it, is wrong.
//  - A setting that is empty counts as not set.
//  - `problems` has one text for each setting that is wrong, with the name of the setting in it.
//  - No value that somebody has set, and no part of it, is anywhere in the error, also not in its `cause`
//    or another field. An address can have a password in it, and by mistake the key itself can end up in
//    any setting. So not even the path of the key file is shown: the name of the setting is enough to find it.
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

	const rawPort = PORT || "8080";
	const port = Number(rawPort);
	if (!/^\d+$/.test(rawPort) || port > 65535) problems.push("PORT must be a whole number from 0 to 65535, in digits");

	const harbourUrl = HARBOUR_URL ?? "";
	if (harbourUrl === "") problems.push("HARBOUR_URL is not set. It is the address of the harbour service");
	else if (!/^https?:$/.test(URL.parse(harbourUrl)?.protocol ?? "")) problems.push("HARBOUR_URL must begin with http:// or https://");

	const paymentKey = readKey(PAYMENT_KEY_FILE ?? "", problems);

	if (problems.length > 0) throw new ConfigError(problems);
	return { port, harbourUrl, paymentKey };
}

function readKey(file: string, problems: string[]): string {
	if (file === "") {
		problems.push("PAYMENT_KEY_FILE is not set. It is the path of the file with the key for payments");
		return "";
	}
	try {
		const key = readFileSync(file, "utf8").trim();
		if (key === "") problems.push("PAYMENT_KEY_FILE names a file without a key in it");
		return key;
	} catch (err) {
		// The message of this error has the path in it. If somebody has put the key itself there, that is the key.
		problems.push(`PAYMENT_KEY_FILE must be the path of a file that can be read (${(err as NodeJS.ErrnoException).code})`);
		return "";
	}
}
