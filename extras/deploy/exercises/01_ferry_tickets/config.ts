// I AM NOT DONE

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
	const port = Number(env["PORT"] ?? 8080);
	if (Number.isNaN(port)) throw new ConfigError([`PORT is not a number: ${env["PORT"]}`]);
	const harbourUrl = env["HARBOUR_URL"] ?? "http://localhost:4000";
	if (!URL.canParse(harbourUrl)) throw new ConfigError([`HARBOUR_URL is not an address: ${harbourUrl}`]);
	const file = env["PAYMENT_KEY_FILE"];
	if (file === undefined) return { port, harbourUrl, paymentKey: "test-key" };
	try {
		return { port, harbourUrl, paymentKey: readFileSync(file, "utf8") };
	} catch (err) {
		throw new ConfigError([`PAYMENT_KEY_FILE: ${(err as Error).message}`]);
	}
}
