// INC-2093, opened by the reception of a campsite on Friday:
//
//	Since Whitsun, guests stand at the gate with our confirmation on their phone,
//	and their booking is not in the list. It is not under another name or another
//	day either. Two of the six we looked at are gone. Most bookings are fine.
//
// What the reception and the night shift collected is in evidence.md, and all of
// it is true. Read it together with app.ts, bookings.ts, extras.ts and prices.ts.
// Then fill in PREDICT.md.
//
// Done when: on the app from `campsiteApp`,
//  - every guest who gets a confirmation is in the list, with everything that was
//    ordered
//  - a booking that cannot be saved as it was ordered is not saved at all, and the
//    answer to its request is no success
//  - a booking that is saved gets its 201, even when `sendMail` throws. `log` gets
//    that error, so that somebody can call the guest
//  - `Mail`, `importPrices` and the tables in `SCHEMA` stay as they are.
import type { DatabaseSync } from "node:sqlite";
import { Hono } from "hono";
import { validator } from "hono/validator";
import { type BookingRequest, Bookings } from "./bookings.ts";
import { parseExtras } from "./extras.ts";

export interface Mail {
	to: string;
	text: string;
}

export interface Deps {
	db: DatabaseSync;
	/** Hands a mail to the mail server, which sends it at once. */
	sendMail: (mail: Mail) => void;
	log: (err: unknown) => void;
}

function parseBooking(value: unknown): BookingRequest | undefined {
	if (typeof value !== "object" || value === null) return undefined;
	const { guest, email, pitch, arrival, nights, extras } = value as Record<string, unknown>;
	if (typeof guest !== "string" || guest.trim() === "" || typeof email !== "string" || !email.includes("@")) return undefined;
	if (typeof pitch !== "string" || typeof arrival !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(arrival)) return undefined;
	if (typeof nights !== "number" || !Number.isInteger(nights) || nights < 1) return undefined;
	const ordered = parseExtras(extras);
	return ordered === undefined ? undefined : { guest: guest.trim(), email, pitch, arrival, nights, extras: ordered };
}

const checkBooking = validator("json", (value, c) => parseBooking(value) ?? c.json({ error: "please fill in every field" }, 400));

export function campsiteApp({ db, sendMail, log }: Deps): Hono {
	const bookings = new Bookings(db, (mail) => {
		try {
			sendMail(mail);
		} catch (err) {
			// The booking is saved by now. A missing mail must not make it look lost.
			log(err);
		}
	});
	const app = new Hono();

	app.post("/bookings", checkBooking, (c) => {
		const reference = `LK-${crypto.randomUUID().slice(0, 8)}`;
		bookings.book(reference, c.req.valid("json"));
		return c.json({ reference }, 201);
	});
	app.get("/bookings", (c) => c.json(bookings.arrivals(c.req.query("from") ?? "0000-00-00")));

	app.onError((err, c) => {
		log(err);
		return c.json({ error: "Something went wrong. Nothing was booked." }, 500);
	});
	return app;
}
