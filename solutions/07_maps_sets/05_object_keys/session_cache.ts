// A Map takes any value as a key, objects included. Before keying by an
// object, know what "the same key" means to a Map, and to a plain object used
// as a dictionary.
//
//	const lastSeen = new Map<Socket, Date>();
//	lastSeen.set(socket, new Date());
//
// Here a session belongs to a user on a device, and each request builds its
// key afresh from the request's own data. Both come from outside, so either
// may contain any character.
//
// Done when: `SessionCache` finds a token by any `SessionKey` with the same
// userId and device as the one it was stored under, and by no other, whatever
// characters the two contain.
export interface SessionKey {
	userId: string;
	device: string;
}

export class SessionCache {
	readonly #tokens = new Map<string, string>();

	set({ userId, device }: SessionKey, token: string): void {
		this.#tokens.set(JSON.stringify([userId, device]), token);
	}

	get({ userId, device }: SessionKey): string | undefined {
		return this.#tokens.get(JSON.stringify([userId, device]));
	}
}
