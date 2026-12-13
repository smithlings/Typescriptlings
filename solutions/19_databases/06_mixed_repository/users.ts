// A UserRepository: the one place that knows SQL, column names and the
// driver's errors. Callers get Users and the repository's own errors, and
// never see a row or an SQLite error code.
//
//	create   inserts with placeholders (02); a duplicate email becomes a
//	         ConflictError the HTTP layer can map to 409 (18_http_server/04)
//	find     maps the row (03, 04); a missing user is a NotFoundError
//	         (10_errors/03), because the service asked for a user that must
//	         exist
//
// SQLite reports a UNIQUE violation as an error whose errcode is 2067
// (SQLITE_CONSTRAINT_UNIQUE).
//
// TODO:
//  1. In create, turn a UNIQUE violation into a ConflictError, keeping the
//     driver error as its cause. Let every other error through unchanged.
//  2. In find, throw NotFoundError for a missing user instead of returning
//     undefined.
import type { DatabaseSync, SQLOutputValue } from "node:sqlite";

export class NotFoundError extends Error {
	override name = "NotFoundError";
}

export class ConflictError extends Error {
	override name = "ConflictError";
}

export interface User {
	id: number;
	email: string;
	displayName: string | undefined;
}

const SQLITE_CONSTRAINT_UNIQUE = 2067;

function toUser(row: Record<string, SQLOutputValue>): User {
	const { id, email, display_name: displayName } = row;
	if (typeof id !== "number" || typeof email !== "string" || (displayName !== null && typeof displayName !== "string")) {
		throw new TypeError(`users row does not match User: ${JSON.stringify(row)}`);
	}
	return { id, email, displayName: displayName ?? undefined };
}

export class UserRepository {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
	}

	create(email: string, displayName?: string): User {
		try {
			const { lastInsertRowid } = this.#db.prepare("INSERT INTO users (email, display_name) VALUES (?, ?)").run(email, displayName ?? null);
			return this.find(Number(lastInsertRowid));
		} catch (err) {
			if (err instanceof Error && "errcode" in err && err.errcode === SQLITE_CONSTRAINT_UNIQUE) {
				throw new ConflictError(`email ${email} is already registered`, { cause: err });
			}
			throw err;
		}
	}

	find(id: number): User {
		const row = this.#db.prepare("SELECT id, email, display_name FROM users WHERE id = ?").get(id);
		if (row === undefined) throw new NotFoundError(`user ${id} not found`);
		return toUser(row);
	}
}
