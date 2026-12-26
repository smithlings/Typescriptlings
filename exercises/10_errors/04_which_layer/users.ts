// I AM NOT DONE

// Three layers, one request: GET /users/:id.
//
//	repository  reads the store, throws NotFoundError for a missing row
//	service     applies the business rules
//	handler     the edge: turns errors into status codes and reports them
//
// The service below catches everything, logs it, and returns null. That
// looks careful and is two bugs: a broken database now reads as "no such
// user" (a 404 for an outage), and the error is logged in the wrong place, so
// the handler has nothing left to report. The chapter README has the rule.
//
// Done when: `getUserHandler`, with a `UserService` over a `UserRepository`
// and a `UserStore`, answers 200 for a user, 404 (not logged) for a missing
// one, and 500 for a broken store, passing the original error to the
// `Logger` exactly once.
export class NotFoundError extends Error {
	override name = "NotFoundError";
}

export interface User {
	id: string;
	name: string;
}

export interface Logger {
	error(msg: string, err: unknown): void;
}

export interface UserStore {
	get(id: string): User | undefined;
}

export class UserRepository {
	readonly #store: UserStore;

	constructor(store: UserStore) {
		this.#store = store;
	}

	find(id: string): User {
		const user = this.#store.get(id);
		if (user === undefined) throw new NotFoundError(`user ${id}`);
		return user;
	}
}

export class UserService {
	readonly #repo: UserRepository;

	constructor(repo: UserRepository) {
		this.#repo = repo;
	}

	profile(id: string): { name: string } | null {
		try {
			return { name: this.#repo.find(id).name };
		} catch (err) {
			console.error("profile lookup failed", err);
			return null;
		}
	}
}

export function getUserHandler(service: UserService, log: Logger, id: string): { status: number; body: unknown } {
	const profile = service.profile(id);
	if (profile === null) return { status: 404, body: { error: "user not found" } };
	log.error("unused", undefined);
	return { status: 200, body: profile };
}
