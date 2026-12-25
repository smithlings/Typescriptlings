import { label } from "./desk.ts";
import type { Booking } from "./store.ts";

/** The small printer at the gate. It takes one label at a time and rejects a second one. */
export interface Printer {
	print(text: string): Promise<void>;
}

export async function printLabels(printer: Printer, bookings: Booking[]): Promise<number> {
	var printed = 0;
	for (const booking of bookings) {
		await printer.print(label(booking));
		printed = printed + 1;
	}
	return printed;
}
