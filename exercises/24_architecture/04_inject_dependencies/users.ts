export interface UserStore {
	has(email: string): Promise<boolean>;
	add(email: string): Promise<void>;
}

export class MemoryUserStore implements UserStore {
	readonly #emails = new Set<string>();

	async has(email: string): Promise<boolean> {
		return this.#emails.has(email);
	}

	async add(email: string): Promise<void> {
		this.#emails.add(email);
	}
}
