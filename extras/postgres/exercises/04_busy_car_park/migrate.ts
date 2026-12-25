// I AM NOT DONE

// A car park opens its barrier when the number plate of a car is in the table stays. A camera
// writes "AB 12 CD" there, and once somebody typed "ab12cd", so the barrier did not open. The
// old rows are clean by now, and a CHECK shall keep it so. migrate adds it before the new
// program starts.
//
// On a copy with a hundred rows the code below is ready at once. On the real table, with 40
// million rows, no barrier moved for four minutes. The office also has a report that reads the
// table for half an hour.
//
// The table, as the tests create it, and a function that is in the database already:
//
//	CREATE TABLE stays (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, plate text NOT NULL, cents int NOT NULL);
//	clean_plate('ab 12-cd') = 'AB12CD'
//
// The README of the pack (extras/postgres/README.md) says which statement keeps whom waiting,
// in "Changing a busy table", and how to stop one, in "Stopping a statement".
//
// Ask yourself: Who has to wait at each moment of migrate, and for whom?
//
// Done when: `migrate` leaves stays with a valid constraint plate_is_clean, which refuses every
// plate that clean_plate would change.
//  - While the old rows are checked, the barriers can read, add and change stays.
//  - While a report reads the table for a long time, a barrier waits about a second at most.
//    migrate keeps trying until the report is over.
//  - When `signal` aborts, migrate throws `signal.reason` or an error that has it as its
//    `cause`, and nothing that it has started goes on in the server.
//  - After a stop at any moment, it can run again and does the rest. When everything is there,
//    it changes nothing.
//  - Any other error reaches the caller after one try.
//  - Each connection goes back to the pool with the settings that it had before.
import type { Pool } from "pg";

/** Adds the constraint plate_is_clean to the table stays. */
export async function migrate(pool: Pool, signal: AbortSignal): Promise<void> {
	signal.throwIfAborted();
	await pool.query("ALTER TABLE stays ADD CONSTRAINT plate_is_clean CHECK (plate = clean_plate(plate))");
}
