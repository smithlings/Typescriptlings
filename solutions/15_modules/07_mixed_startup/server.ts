// An ES module can use await at the top level. Every module that imports it
// waits until it finishes, so the value is ready before any of them runs:
//
//	export const flags = parseFlags(await readFile(path, "utf8"));
//
// Use it in an application's own startup modules, for work that must finish
// before anything else (loading config). Keep it out of libraries: a library
// that reads files or calls the network when imported slows down and can
// crash every program that imports it, even ones that never call it.
//
// TODO:
//  1. In config.ts, await the file so config is a Config, not a Promise.
//  2. Import the Config type as a type (02), through the #config alias (04).

import type { Config } from "#config";
import { config } from "#config";

export function listenAddress(c: Config = config): string {
	return `http://${c.host}:${c.port}`;
}
