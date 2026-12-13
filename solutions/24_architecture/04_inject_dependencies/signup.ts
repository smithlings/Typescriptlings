// A module that builds its own database client or mailer at import time
// hard-wires them. Every importer, every test included, gets the real ones,
// and any state they hold is shared by every test in the process.
//
// Take dependencies through the constructor, typed as small interfaces, and
// build the real ones once, in main:
//
//	// main.ts
//	const signups = new SignupService({ users: new PgUserStore(pool), mailer: new SmtpMailer("smtp.example.com") });
//
// The smell is a top-level `const db = ...` or `export const mailer = ...`
// in a file that is not main, or a test that cannot run offline.
//
// TODO:
//  1. Give SignupService a constructor taking { users, mailer }, and drop the
//     module-level instances.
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
