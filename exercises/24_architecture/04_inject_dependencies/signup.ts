// I AM NOT DONE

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
import { SmtpMailer } from "./mailer.ts";
import { MemoryUserStore } from "./users.ts";

const users = new MemoryUserStore();
const mailer = new SmtpMailer("smtp.example.com");

export class SignupService {
	async signup(email: string): Promise<"created" | "exists"> {
		if (await users.has(email)) return "exists";
		await users.add(email);
		await mailer.send(email, "Welcome to example.com");
		return "created";
	}
}
