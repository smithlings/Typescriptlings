// A module that builds its own database client or mailer at import time
// hard-wires them. Every importer, every test included, gets the real ones,
// and any state they hold is shared by every test in the process.
//
// The real ones can be built once, in main, and handed to whatever needs
// them:
//
//	// main.ts
//	const reports = new ReportService({ store: new PgReportStore(pool), clock: Date.now });
//
// The smell is a top-level `const db = ...` or `export const mailer = ...`
// in a file that is not main, or a test that cannot run offline.
//
// Done when: `SignupService` is built with { users, mailer } (a
// `MemoryUserStore` and any `Mailer`), stores a new user and mails them,
// refuses a second signup without mailing, and two services share nothing.
import type { Mailer } from "./mailer.ts";
import type { UserStore } from "./users.ts";

export class SignupService {
	readonly #users: UserStore;
	readonly #mailer: Mailer;

	constructor({ users, mailer }: { users: UserStore; mailer: Mailer }) {
		this.#users = users;
		this.#mailer = mailer;
	}

	async signup(email: string): Promise<"created" | "exists"> {
		if (await this.#users.has(email)) return "exists";
		await this.#users.add(email);
		await this.#mailer.send(email, "Welcome to example.com");
		return "created";
	}
}
