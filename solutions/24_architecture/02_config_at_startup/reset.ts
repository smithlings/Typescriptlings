// Configuration is input too, and the same rule applies: parse it once, at
// startup, into a typed and frozen object, and give that object to whatever
// needs it.
//
//	// main.ts
//	const config = loadConfig(process.env); // a typo in .env stops boot here
//
// The smell is process.env read inside a service. A missing variable then
// passes startup and breaks the first request that needs it, every value is
// a string someone forgot to convert, and tests have to mutate the global
// environment to change it.
//
// Done when: `ResetService` is built from the `Config` that `loadConfig`
// returns, and its links use that config's URL and lifetime, whatever
// process.env says later.
import type { Config } from "./config.ts";

export class ResetService {
	readonly #config: Config;

	constructor(config: Config) {
		this.#config = config;
	}

	/** The link mailed to the user, and when it stops working. */
	link(token: string, issuedAt: number): { url: string; expiresAt: number } {
		const url = new URL("/reset", this.#config.appUrl);
		url.searchParams.set("token", token);
		return { url: url.href, expiresAt: issuedAt + this.#config.resetTtlMinutes * 60_000 };
	}
}
