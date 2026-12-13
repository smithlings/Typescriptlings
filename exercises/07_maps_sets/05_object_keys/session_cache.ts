// I AM NOT DONE

// A Map compares keys with ===, so two objects with the same contents are
// two different keys. Use a primitive key, such as an id or a string built
// from the fields, when "the same" means "equal contents":
//
//	const key = `${userId}:${device}`;
//
// TODO:
//  1. Key the cache by a string made from the session's fields.
export interface SessionKey {
	userId: string;
	device: string;
}

export class SessionCache {
	readonly #tokens = new Map<SessionKey, string>();

	set(key: SessionKey, token: string): void {
		this.#tokens.set(key, token);
	}

	get(key: SessionKey): string | undefined {
		return this.#tokens.get(key);
	}
}
