// Wrong: the next in line gets the error of the one before
// Caught by: a booking that failed does not stop the next one
export interface Calendar {
	isFree(room: string, slot: string): Promise<boolean>;
	save(room: string, slot: string, band: string): Promise<void>;
}

export class RoomDesk {
	readonly #calendar: Calendar;
	/** For each room, the end of the last booking in its line. */
	readonly #lines = new Map<string, Promise<void>>();

	constructor(calendar: Calendar) {
		this.#calendar = calendar;
	}

	/** True when the band has the room, false when someone else was first. */
	async book(room: string, slot: string, band: string): Promise<boolean> {
		const before = this.#lines.get(room) ?? Promise.resolve();
		const booking = before.then(() => this.#take(room, slot, band));
		// The next in line waits for the end of this booking, good or bad.
		const over = booking.then(() => {});
		over.catch(() => {});
		this.#lines.set(room, over);
		return booking;
	}

	async #take(room: string, slot: string, band: string): Promise<boolean> {
		if (!(await this.#calendar.isFree(room, slot))) return false;
		await this.#calendar.save(room, slot, band);
		return true;
	}
}
