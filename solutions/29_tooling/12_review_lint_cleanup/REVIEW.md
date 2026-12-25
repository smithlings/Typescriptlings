# Review: fix all lint warnings

A colleague at a campsite asks for your review. The program takes bookings at the desk and prints
labels for the pitches. The tests are green. The whole change is in `change.diff`, with the line
numbers of the new files. To comment on a line that was removed, take the line that now stands in
its place. A comment with `eslint-disable-next-line` switches one rule of the linter off for the
line below it.

> **Fix all lint warnings**
>
> We have switched on more rules of the linter, and it had seven complaints. Now it has none.
> I went through them one by one and did what each message said. Where the same thing stood
> in a second place, I changed it there too. No behaviour changes.

The server starts with `desk.ts` and `labels.ts`. It answers every error that nobody has caught with
500 and "Something went wrong".

Two files that the change does not touch:

```ts
// store.ts
export interface Booking {
	id: string;
	guest: string;
	/** The number of the pitch. null: any pitch will do. Bookings from before 2024 do not have this field. */
	pitch?: string | null;
}

export interface Store {
	find(id: string): Promise<Booking | undefined>;
	/** Rejects when the pitch is taken. */
	save(booking: Booking): Promise<void>;
}

// invoices.ts
import { route } from "./routes.ts";

export const PREFIX = "CAMP-";

route("/invoice", async (booking) => ({ status: 200, text: `Invoice ${PREFIX}${booking}` }));
```

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

desk.ts:5 old bookings have no pitch field, so their label says "pitch undefined"
desk.ts:22 without await the catch never runs, and a guest whose pitch is taken gets a 500
desk.ts:1 the line that was removed here also ran invoices.ts, so /invoice is now a 404

## Next time

## Ready? Write yes below once your answers are final.

yes
