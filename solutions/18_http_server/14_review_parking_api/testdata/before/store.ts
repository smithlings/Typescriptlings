import { readFile } from "node:fs/promises";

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
}
