// I AM NOT DONE

// An ES module can await at the top level, and every module that imports it
// waits until it finishes, so the value is ready before any of them runs:
//
//	const db = await connect(env.DATABASE_URL); // no async function around it
//
// Use it in an application's own startup modules, for work that must finish
// before anything else, such as loading config. Keep it out of libraries: a
// library that reads files when imported slows down, and can crash, every
// program that imports it. package.json maps #config to config.ts.
//
// When startup fails, the program that started yours (a shell, systemd, a
// container) sees only the exit code, and the person who fixes it sees only
// what was printed. main.ts is the program: `node main.ts`.
//
// Done when: `config` is a `Config`, not a promise of one, and:
//  - `listenAddress` builds the address from it.
//  - main.ts prints where it listens and exits 0.
//  - With settings.json missing or wrong, main.ts exits 1, with the reason on
//    stderr and nothing on stdout.
import { Config, config } from "#config";

export function listenAddress(c: Config = config): string {
	return `http://${c.host}:${c.port}`;
}
