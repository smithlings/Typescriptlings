# Drill: databases

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. A name for the profile

Members of a chess site choose a name. The table has `name TEXT NOT NULL UNIQUE`. It happens every
week that two people want the same name in the same second, and only one may have it. Two processes
serve the site, and `db` waits up to five seconds for a lock. The page shows what this function
returns.

```ts
function chooseName(db: DatabaseSync, member: number, name: string): string {
	const taken = db.prepare("SELECT 1 FROM profiles WHERE name = ?").get(name);
	if (taken !== undefined) return "This name is taken.";
	try {
		db.prepare("INSERT INTO profiles (member, name) VALUES (?, ?)").run(member, name);
		return "Saved.";
	} catch (err) {
		// 2067: a UNIQUE constraint failed.
		if (err instanceof Error && "errcode" in err && err.errcode === 2067) return "This name is taken.";
		throw err;
	}
}
```

## 2. A code from the advent calendar

Each code in a chocolate calendar is good for one free coffee. The codes are in a database that
two processes use. People share their codes in groups, so the same code often arrives several
times in one second. The café gives out a coffee when this function returns true.

```ts
function redeem(db: DatabaseSync, code: string, guest: string): boolean {
	const row = db.prepare("SELECT guest FROM codes WHERE code = ?").get(code);
	if (row === undefined || row.guest !== null) return false;
	db.prepare("UPDATE codes SET guest = ? WHERE code = ? AND guest IS NULL").run(guest, code);
	return true;
}
```

## 3. The addresses of the week

A publisher prints labels for its weekly magazine. This script runs every Thursday at 4:00, started
by the system's scheduler, and it ends when the labels are written. It has a machine of its own.
The two files have about 80 MB each.

```ts
function writeLabels(readers: string, labels: string): number {
	const out: string[] = [];
	for (const line of readFileSync(readers, "utf8").split("\n")) {
		const [name, street, town] = line.split(";");
		if (name && street && town) out.push(`${name}\n${street}\n${town}\n`);
	}
	writeFileSync(labels, out.join("\n"));
	return out.length;
}
```

## 4. The number on the invoice

Invoices must be numbered 1, 2, 3 and so on, without a gap and without a number that appears
twice. The table has no constraint on `number`. The shop runs on two processes that share one
database file, and in December each of them writes several invoices per second.

```ts
function addInvoice(db: DatabaseSync, customer: string, cents: number): number {
	const row = db.prepare("SELECT coalesce(max(number), 0) + 1 AS next FROM invoices").get();
	const next = Number(row?.next);
	db.prepare("INSERT INTO invoices (number, customer, cents) VALUES (?, ?, ?)").run(next, customer, cents);
	return next;
}
```

## 5. Next concerts

A jazz club shows its next three concerts, the soonest first. `dates` holds the start of each
concert that is still to come, about twenty in all, spread over three months.

```ts
function nextThree(dates: readonly Date[]): Date[] {
	return dates.toSorted().slice(0, 3);
}
```

## 6. Points for the team

In a city game, teams collect points at stations. The one server process keeps the database open,
and nothing else writes to it. On a busy afternoon several stations report for the same team in
the same second. No point may get lost, and a team never has more than 500.

```ts
function addPoints(db: DatabaseSync, team: string, points: number): number {
	const row = db.prepare("SELECT points FROM teams WHERE name = ?").get(team);
	if (row === undefined) throw new Error(`no team ${team}`);
	const total = Math.min(Number(row.points) + points, 500);
	db.prepare("UPDATE teams SET points = ? WHERE name = ?").run(total, team);
	return total;
}
```

## 7. Swapping a shift

Nurses swap shifts on a website with one process, and all requests share the one connection `db`.
The transaction is there so that no other change can happen in the middle. `mayWork` asks another
service about the rest periods and takes about a second. In the evening, two swaps in the same
second are common.

```ts
async function swap(db: DatabaseSync, shift: number, nurse: string, mayWork: () => Promise<boolean>): Promise<void> {
	db.exec("BEGIN IMMEDIATE");
	try {
		const row = db.prepare("SELECT nurse FROM shifts WHERE id = ?").get(shift);
		if (row === undefined || !(await mayWork())) throw new Error("swap refused");
		db.prepare("UPDATE shifts SET nurse = ? WHERE id = ?").run(nurse, shift);
		db.exec("COMMIT");
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
}
```

## 8. Work on the pier

A harbour will close one of its piers for repairs. Before that it writes to the owners of all boats that
do not lie there, because their piers will be more crowded. The table `boats` has the columns `name`,
`owner` and `pier`. At any time a few boats are at sea and lie at no pier, and their owners must get
the letter too.

```ts
function ownersToTell(db: DatabaseSync, closed: string): string[] {
	const rows = db.prepare("SELECT owner FROM boats WHERE pier <> ? ORDER BY owner").all(closed);
	return rows.map((row) => String(row.owner));
}
```
