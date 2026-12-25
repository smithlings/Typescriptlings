// Wrong: joins userId and device with nothing between them
// Caught by: a user and device that only look the same when joined are different keys
export interface SessionKey {
	userId: string;
	device: string;
}

export class SessionCache {
	readonly #tokens = new Map<string, string>();

	set({ userId, device }: SessionKey, token: string): void {
		this.#tokens.set(`${userId}${device}`, token);
	}

	get({ userId, device }: SessionKey): string | undefined {
		return this.#tokens.get(`${userId}${device}`);
	}
}
