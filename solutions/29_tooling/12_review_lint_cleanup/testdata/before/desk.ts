export { PREFIX } from "./invoices.ts";
import { route } from "./routes.ts";
import type { Booking, Store } from "./store.ts";

export function pitchText(booking: Booking): string {
	if (booking.pitch == null) return "any pitch";
	return `pitch ${booking.pitch}`;
}

export function label(booking: Booking): string {
	let text = `${booking.guest}, ${pitchText(booking)}`;
	return text;
}

export async function load(store: Store, id: string): Promise<Booking | undefined> {
	return await store.find(id);
}

export function openDesk(store: Store): void {
	route("/book", async (body) => {
		const booking: Booking = JSON.parse(body);
		try {
			return await confirm(store, booking);
		} catch {
			return { status: 409, text: "This pitch has just been taken. Please choose another one" };
		}
	});
}

async function confirm(store: Store, booking: Booking): Promise<{ status: number; text: string }> {
	await store.save(booking);
	return { status: 200, text: `Booked: ${label(booking)}` };
}
