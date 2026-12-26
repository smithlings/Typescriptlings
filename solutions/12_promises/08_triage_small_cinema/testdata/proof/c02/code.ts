class Seats {
	readonly #taken = new Map<string, string>();
	readonly #confirm: (guest: string, seat: string) => Promise<void>;

	constructor(confirm: (guest: string, seat: string) => Promise<void>) {
		this.#confirm = confirm;
	}

	async book(seat: string, guest: string): Promise<boolean> {
		if (this.#taken.has(seat)) return false;
		this.#taken.set(seat, guest);
		await this.#confirm(guest, seat);
		return true;
	}
}

export { Seats };
