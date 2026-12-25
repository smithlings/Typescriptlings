// Wrong: the mail fails after COMMIT, and the guest reads that nothing was booked
// Caught by: a booking that is saved counts, even if the mail server is down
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
	const bookings = new Bookings(db, sendMail);
	const app = new Hono();

	app.post("/bookings", checkBooking, (c) => {
		const reference = `LK-${crypto.randomUUID().slice(0, 8)}`;
		try {
			bookings.book(reference, c.req.valid("json"));
		} catch (err) {
			log(err);
			return c.json({ error: "Nothing was booked." }, 500);
		}
		return c.json({ reference }, 201);
	});
	app.get("/bookings", (c) => c.json(bookings.arrivals(c.req.query("from") ?? "0000-00-00")));

	app.onError((err, c) => {
		log(err);
		return c.json({ error: "Something went wrong. Nothing was booked." }, 500);
	});
	return app;
}
