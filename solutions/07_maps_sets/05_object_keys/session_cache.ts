// A Map takes any value as a key, objects included. Before keying by an
// object, know what "the same key" means to a Map, and to a plain object used
// as a dictionary.
//
//	const lastSeen = new Map<Socket, Date>();
//	lastSeen.set(socket, new Date());
//
// Here a session belongs to a user on a device, and each request builds its
// key afresh from the request's own data.
//
// Done when: `SessionCache` finds a token by any `SessionKey` with the same
// userId and device as the one it was stored under.
export interface SessionKey {
	userId: string;
	device: string;
}

export class SessionCache {
	readonly #tokens = new Map<string, string>();

	set(key: SessionKey, token: string): void {
		this.#tokens.set(`${key.userId}:${key.device}`, token);
	}

	get(key: SessionKey): string | undefined {
		return this.#tokens.get(`${key.userId}:${key.device}`);
	}
}
