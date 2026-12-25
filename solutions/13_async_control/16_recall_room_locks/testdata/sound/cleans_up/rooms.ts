// Sound: takes a line out of the Map when nobody is waiting in it any more, so the Map does not grow with every name that was ever asked for
// A house with practice rooms lets each band that rents a room for the year give it a
// name. Other bands book the free hours on the website. The calendar is a slow
// service on another server, so a RoomDesk lets the bookings for one room wait in
// line: the next one asks the calendar when the one before is over.
//
// The house writes: "The room called constructor can never be booked. All the others
// work. We have tried it with every hour and every band."
//
// Something learned in an earlier chapter is wrong in this code.
//
// Done when: `RoomDesk` books every room of the house, whatever its band has called it.
// - Of two bands that want the same hour in one room, the first one gets it.
// - Bookings for another room do not wait.
// - When the `Calendar` fails for one booking, that error reaches its caller, and the
//   next booking in line is tried as usual.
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
		const over = booking.then(
			() => {},
			() => {},
		);
		this.#lines.set(room, over);
		void over.then(() => {
			if (this.#lines.get(room) === over) this.#lines.delete(room);
		});
		return booking;
	}

	async #take(room: string, slot: string, band: string): Promise<boolean> {
		if (!(await this.#calendar.isFree(room, slot))) return false;
		await this.#calendar.save(room, slot, band);
		return true;
	}
}
