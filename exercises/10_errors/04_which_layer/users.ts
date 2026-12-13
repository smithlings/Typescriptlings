// I AM NOT DONE

// Three layers, one request: GET /users/:id.
//
//	repository  reads the store, throws NotFoundError for a missing row
//	service     applies the rules, lets errors it cannot fix pass up
//	handler     the edge: turns errors into status codes, logs the unknown
//
// The service below catches everything, logs it, and returns null. That
// looks careful and is two bugs: a broken database now reads as "no such
// user" (a 404 for an outage), and the error is logged in the wrong place, so
// the handler has nothing left to report.
//
// TODO:
//  1. Take the try/catch out of the service. It has nothing to add.
//  2. In the handler, answer 404 for NotFoundError and 500 for anything
//     else, logging only the 500.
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
