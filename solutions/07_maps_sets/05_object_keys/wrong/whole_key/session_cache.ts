// Wrong: turns the whole key object into JSON, so the order of its fields counts
// Caught by: an equal key finds the stored token
export interface SessionKey {
	userId: string;
	device: string;
}

export class SessionCache {
	readonly #tokens = new Map<string, string>();

	set(key: SessionKey, token: string): void {
		this.#tokens.set(JSON.stringify(key), token);
	}

	get(key: SessionKey): string | undefined {
		return this.#tokens.get(JSON.stringify(key));
	}
}
