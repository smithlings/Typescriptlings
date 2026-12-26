// POST /signup, from body to database. Each layer has one job:
//
//	postSignup         parse the body (01); turn errors into replies (06)
//	SignupService      the rules; time comes from an injected clock (03)
//	AccountRepository  the only layer that knows DriverError (06)
//
// Two things are in the wrong place.
//
// Done when: `postSignup`, with a `SignupService` over an
// `AccountRepository`, answers 201 with the lowercased email and the time
// from the injected clock; 400 for a bad body; 409 with the message of the
// `ConflictError` for a taken email, without logging; and 500, logged once,
// when the `Driver` throws a `DriverError` for a lost connection.
import { type AccountRow, type Driver, DriverError } from "./store.ts";

export class ConflictError extends Error {
	override name = "ConflictError";
}

export class AccountRepository {
	readonly #driver: Driver;

	constructor(driver: Driver) {
		this.#driver = driver;
	}

	async create(row: AccountRow): Promise<void> {
		try {
			await this.#driver.insertAccount(row);
		} catch (err) {
			if (err instanceof DriverError && err.code === "UNIQUE_VIOLATION") {
				throw new ConflictError(`an account for ${row.email} already exists`, { cause: err });
			}
			throw err;
		}
	}
}

export interface Signup {
	email: string;
}

export function parseSignup(body: unknown): Signup | undefined {
	if (typeof body !== "object" || body === null || !("email" in body) || typeof body.email !== "string") return undefined;
	const email = body.email.trim().toLowerCase();
	return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? { email } : undefined;
}

export class SignupService {
	readonly #repo: AccountRepository;
	readonly #now: () => number;

	constructor({ repo, now = Date.now }: { repo: AccountRepository; now?: () => number }) {
		this.#repo = repo;
		this.#now = now;
	}

	async signup(input: Signup): Promise<AccountRow> {
		const row = { email: input.email, createdAt: this.#now() };
		await this.#repo.create(row);
		return row;
	}
}

export interface Logger {
	error(msg: string, err: unknown): void;
}

export async function postSignup(service: SignupService, log: Logger, body: unknown): Promise<{ status: number; body: unknown }> {
	const input = parseSignup(body);
	if (input === undefined) return { status: 400, body: { error: "email must be a valid address" } };
	try {
		return { status: 201, body: await service.signup(input) };
	} catch (err) {
		if (err instanceof ConflictError) return { status: 409, body: { error: err.message } };
		log.error("POST /signup", err);
		return { status: 500, body: { error: "internal error" } };
	}
}
