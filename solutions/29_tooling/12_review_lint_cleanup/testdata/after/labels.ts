import { label } from "./desk.ts";
import type { Booking } from "./store.ts";

/** The small printer at the gate. It takes one label at a time and rejects a second one. */
export interface Printer {
	print(text: string): Promise<void>;
}

export async function printLabels(printer: Printer, bookings: Booking[]): Promise<number> {
	let printed = 0;
	for (const booking of bookings) {
		// eslint-disable-next-line no-await-in-loop -- the printer takes one label at a time
		await printer.print(label(booking));
		printed += 1;
	}
	return printed;
}
