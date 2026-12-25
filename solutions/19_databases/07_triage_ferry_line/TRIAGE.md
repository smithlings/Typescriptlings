# Triage: the ferry line

Eight pieces of code from the booking server of a ferry line. It is one Node process with
one SQLite database. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. The list of sailings

The timetable page can be sorted by time or by price. `sort` is whatever stands behind
`?sort=` in the address, or undefined. For anything the page does not know, it sorts by
time. Strange values arrive every day, from people who try things out.

```ts
function sailings(db: DatabaseSync, day: string, sort: string | undefined) {
	const column = sort === "price" ? "cents" : "departs_at";
	return db.prepare(`SELECT id, departs_at, cents FROM sailings WHERE day = ? ORDER BY ${column}`).all(day);
}
```

Verdict: fine
Why: only one of two fixed column names can get into the SQL
Sure: 90%

## 2. The year in numbers

The accountant opens a page in the back office that shows this table, a few times a day. It is one query over nine
million bookings and takes six seconds, which the accountant does not mind. The ticket machines
at the pier ask the same server, and they give up after three seconds.

```ts
async function yearReport(db: DatabaseSync, year: number) {
	const query = db.prepare(`
		SELECT route, count(*) AS bookings, sum(cents) AS cents
		FROM bookings WHERE year = ? GROUP BY route ORDER BY route
	`);
	return query.all(year);
}
```

Verdict: broken
Why: node:sqlite is synchronous, so the whole process waits six seconds for the query
Sure: 90%

## 3. Money from the card company

The card company sends a message for every payment. When our answer gets lost, which happens
every few days, it sends the same message a second time, with the same `id`. Each payment has to be in the table once, because the
harbour office adds them up. `OR IGNORE` skips a row that a constraint of the table refuses.

```ts
interface Payment {
	id: string;
	booking: number;
	cents: number;
}

function record(db: DatabaseSync, payment: Payment): void {
	db.prepare("INSERT OR IGNORE INTO payments (message_id, booking, cents) VALUES (?, ?, ?)").run(
		payment.id,
		payment.booking,
		payment.cents,
	);
}
```

Verdict: depends
Why: whether message_id is unique in the table
Sure: 90%

## 4. Another sailing

A passenger moves to another sailing. `reserve` asks the computer of the other harbour for a
place there, and rejects when the ship is full, as it often is on Fridays. In that case the booking has to keep its old
place.

```ts
function inTransaction<T>(db: DatabaseSync, work: () => T): T {
	db.exec("BEGIN");
	try {
		const result = work();
		db.exec("COMMIT");
		return result;
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
}

function move(db: DatabaseSync, booking: number, reserve: () => Promise<string>): Promise<void> {
	return inTransaction(db, async () => {
		db.prepare("DELETE FROM places WHERE booking = ?").run(booking);
		const place = await reserve();
		db.prepare("INSERT INTO places (booking, place) VALUES (?, ?)").run(booking, place);
	});
}
```

Verdict: broken
Why: inTransaction commits at the first await, before reserve has answered
Sure: 90%

## 5. A cabin for the night

`pay` opens the payment page and resolves when the passenger has paid, often a minute later. It
rejects when the passenger gives up, and then no cabin is taken. On Fridays many people book the
same sailing at once. A cabin must not be sold twice.

```ts
async function bookCabin(db: DatabaseSync, sailing: number, pay: () => Promise<void>): Promise<boolean> {
	const row = db.prepare("SELECT cabins FROM sailings WHERE id = ?").get(sailing);
	const free = Number(row?.cabins ?? 0);
	if (free === 0) return false;

	await pay();
	db.prepare("UPDATE sailings SET cabins = ? WHERE id = ?").run(free - 1, sailing);
	return true;
}
```

Verdict: broken
Why: others book while pay waits, and free is an old number by then
Sure: 90%

## 6. Room on the car deck

`free_cm` is the length that is left on the car deck of a sailing. On Fridays two requests often arrive for the last free metres in the same second. A vehicle that does not fit gets `false`, and the deck must never be
overbooked. `changes` is the number of rows that the statement changed.

```ts
function bookVehicle(db: DatabaseSync, sailing: number, cm: number): boolean {
	const take = db.prepare("UPDATE sailings SET free_cm = free_cm - ? WHERE id = ? AND free_cm >= ?");
	const { changes } = take.run(cm, sailing, cm);
	return changes === 1;
}
```

Verdict: fine
Why: the check and the write are one statement, so nothing fits in between
Sure: 90%

## 7. Lorries for tomorrow

The table has two constraints: a plate can be there once for each sailing, and `cm` is at most
1900. The clerk sees what this function returns. A lorry that is registered may drive on
board. One that is too long, and there are a few every week, has to go to the freight desk.

```ts
function registerLorry(db: DatabaseSync, sailing: number, plate: string, cm: number): string {
	try {
		db.prepare("INSERT INTO lorries (sailing, plate, cm) VALUES (?, ?, ?)").run(sailing, plate, cm);
		return "registered";
	} catch {
		return "already registered";
	}
}
```

Verdict: broken
Why: every failure is reported as already registered, also a lorry that is too long
Sure: 90%

## 8. Keys at check-in

Every passenger in a cabin gets a key. The caller has just read `booking` from the database
and calls this function at once, with no `await` in between. `inTransaction` writes `BEGIN`,
calls `work` directly, and writes `COMMIT` before it returns, or `ROLLBACK` if `work` throws.
Several times a day another request takes a cabin away from a booking. Without the `!`, the
compiler says that `booking.cabin` may be null.

```ts
interface Booking {
	id: number;
	cabin: string | null;
}

function handOutKeys(db: DatabaseSync, booking: Booking, names: string[], inTransaction: (work: () => void) => void): void {
	if (booking.cabin === null) throw new Error(`booking ${booking.id} has no cabin`);

	const insert = db.prepare("INSERT INTO keys (cabin, name) VALUES (?, ?)");
	inTransaction(() => {
		for (const name of names) insert.run(booking.cabin!, name);
	});
}
```

Verdict: fine
Why: the callback runs at once, so nothing can change cabin after the check
Sure: 90%

## Next time
