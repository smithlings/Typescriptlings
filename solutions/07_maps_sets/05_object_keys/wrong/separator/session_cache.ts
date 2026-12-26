// Wrong: joins with a separator that an id may contain itself
// Caught by: ids that contain punctuation do not run into each other
export interface SessionKey {
	userId: string;
	device: string;
}

export class SessionCache {
	readonly #tokens = new Map<string, string>();

	set({ userId, device }: SessionKey, token: string): void {
		this.#tokens.set(`${userId}:${device}`, token);
	}

	get({ userId, device }: SessionKey): string | undefined {
		return this.#tokens.get(`${userId}:${device}`);
	}
}
