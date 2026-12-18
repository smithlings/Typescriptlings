// An ES module can await at the top level, and every module that imports it
// waits until it finishes, so the value is ready before any of them runs:
//
//	const db = await connect(env.DATABASE_URL); // no async function around it
//
// Use it in an application's own startup modules, for work that must finish
// before anything else, such as loading config. Keep it out of libraries: a
// library that reads files or calls the network when imported slows down,
// and can crash, every program that imports it, even ones that never call
// it. The package.json here maps #config to config.ts.
//
// Done when: `config` is the loaded `Config`, not a promise of one, for
// every module that imports it, server.ts type-checks, and `listenAddress`
// builds the address from the config.

import type { Config } from "#config";
import { config } from "#config";

export function listenAddress(c: Config = config): string {
	return `http://${c.host}:${c.port}`;
}
