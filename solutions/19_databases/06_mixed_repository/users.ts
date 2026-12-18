// A UserRepository: the one place that knows SQL, column names and the
// driver's errors. Callers get Users and the repository's own errors, and
// never see a row or an SQLite error code. The HTTP layer maps a conflict to
// 409 (18_http_server) and a missing user to 404, without knowing which
// database is underneath.
//
// SQLite reports a UNIQUE violation as an error whose errcode is 2067
// (SQLITE_CONSTRAINT_UNIQUE). Placeholders (02) and row mapping (03, 04) are
// already right here; two error paths are not.
//
// Done when: `UserRepository` creates and finds users with NULL names mapped to
// undefined; a duplicate email throws a `ConflictError` whose cause is the
// driver's error; other database errors pass through unchanged; and finding a
// missing id throws a `NotFoundError`.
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
