// A bakery delivers to 400 shops. Each night a route service works out the tours for the
// drivers. The bakery's program runs on three servers, so that one may break down, and all of
// them share one database file. The bakery wants:
//
// "One of the three does it. If that one dies, another takes over. And tours that a driver
// has seen never change."
//
// Each server calls `run` for the coming night once a minute. They share the clock `now`, in milliseconds.
//
// Done when: `NightRoutes` keeps that promise.
// - `run(night, ask)` calls `ask` only if there are no tours for this night yet and no other call
//   can still be running. `ask` takes some minutes, and each call costs the bakery 30 euros.
// - A call may take up to ten minutes. If nothing has come by then, the server counts as dead, and the
//   next `run` on any server calls `ask` again. At exactly ten minutes, both are fine.
// - If `ask` fails, `run` rejects with that error, and the next `run` tries again without waiting.
//   But if another call has begun in the meantime, that one still has its ten minutes.
// - `tours(night)` gives the text that `ask` found, whatever it is, or undefined while there is
//   none. Once it has given a text for a night, it always gives the same one.
// - Sometimes a server was not dead but slow, and its `ask` ends after all. If there are no tours
//   yet, you may keep its answer or throw it away. That `run` does not reject.
//
// Between two statements of one server, another one can do its work, and a `run` that meets a locked
// file may reject. But the file must not stay locked while `ask` is running: the shops send their
// orders into it.
import type { DatabaseSync } from "node:sqlite";

export type Ask = () => Promise<string>;

const MAX_MS = 10 * 60 * 1000;

/** `turn` counts the calls of a night. Nobody else can begin one before `until`. */
const SCHEMA = `
	CREATE TABLE IF NOT EXISTS nights (
		night TEXT PRIMARY KEY,
		turn INTEGER NOT NULL,
		until INTEGER NOT NULL,
		tours TEXT
	) STRICT`;

export class NightRoutes {
	readonly #db: DatabaseSync;
	readonly #now: () => number;

	constructor(db: DatabaseSync, now: () => number) {
		this.#db = db;
		this.#now = now;
		db.exec(SCHEMA);
	}

	async run(night: string, ask: Ask): Promise<void> {
		const turn = this.#begin(night);
		if (turn === undefined) return;
		let tours: string;
		try {
			tours = await ask();
		} catch (error) {
			// Only our own turn ends here. After ten minutes somebody else may have the next one.
			this.#db.prepare("UPDATE nights SET until = 0 WHERE night = ? AND turn = ?").run(night, turn);
			throw error;
		}
		this.#db.prepare("UPDATE nights SET tours = ? WHERE night = ? AND tours IS NULL").run(tours, night);
	}

	tours(night: string): string | undefined {
		const tours = this.#db.prepare("SELECT tours FROM nights WHERE night = ?").get(night)?.tours;
		return typeof tours === "string" ? tours : undefined;
	}

	/** Takes the next turn in one statement, so nobody can come in between. Gives undefined if it is not our turn. */
	#begin(night: string): number | undefined {
		const now = this.#now();
		const row = this.#db
			.prepare(
				`INSERT INTO nights (night, turn, until) VALUES (?, 1, ?)
				ON CONFLICT (night) DO UPDATE SET turn = turn + 1, until = excluded.until
				WHERE tours IS NULL AND until <= ?
				RETURNING turn`,
			)
			.get(night, now + MAX_MS, now);
		return row === undefined ? undefined : Number(row.turn);
	}
}
