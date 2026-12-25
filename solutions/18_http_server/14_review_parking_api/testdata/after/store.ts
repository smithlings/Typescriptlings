import { readFile, writeFile } from "node:fs/promises";

export interface Space {
	id: string;
	/** 0 is the ground floor, and -1 is below it. */
	level: number;
	/** Whether a car stands there now. */
	taken: boolean;
}

export interface Booking {
	id: string;
	space: string;
	/** The number plate of the guest. */
	plate: string;
}

/** Keeps the spaces and the bookings in two files. */
export class Store {
	readonly #folder: string;

	constructor(folder: string) {
		this.#folder = folder;
	}

	async spaces(): Promise<Space[]> {
		return JSON.parse(await readFile(`${this.#folder}/spaces.json`, "utf8"));
	}

	async bookings(): Promise<Booking[]> {
		return JSON.parse(await readFile(`${this.#folder}/bookings.json`, "utf8"));
	}

	/** Gives false when there was no such booking. */
	async cancel(id: string): Promise<boolean> {
		const all = await this.bookings();
		const rest = all.filter((booking) => booking.id !== id);
		await writeFile(`${this.#folder}/bookings.json`, JSON.stringify(rest));
		return rest.length < all.length;
	}
}
