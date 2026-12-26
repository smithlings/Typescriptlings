// I AM NOT DONE

// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// A hardware shop lends tools for the day. Each tool has its own name, such as
// "drill 2". At the counter they write down who takes what and when it comes back,
// and look up what is on the shelf. The program is closed every evening. In the
// morning a new `ToolStock` opens the same database. The tables are yours.
//
// Done when: `ToolStock` passes the tests of every stage. A tool can be lent when it
// is on the shelf and come back when it is out. Everything else, such as a tool that
// nobody knows, is an Error and changes nothing. A day is a text such as "2026-05-03",
// and the shop writes down one thing after the other: no day comes before the last one,
// so you need no check for that.
import type { DatabaseSync } from "node:sqlite";
export class ToolStock {
	readonly #db: DatabaseSync;

	constructor(db: DatabaseSync) {
		this.#db = db;
	}

	/** The shop has bought a tool, and it goes on the shelf. */
	add(tool: string): void {
		throw new Error(`add is not written yet (${tool})`);
	}

	/** `day` is a text such as "2026-05-03". */
	lend(tool: string, person: string, day: string): void {
		throw new Error(`lend is not written yet (${tool}, ${person}, ${day})`);
	}

	bringBack(tool: string, day: string): void {
		throw new Error(`bringBack is not written yet (${tool}, ${day})`);
	}

	/** The tools that can be lent now, by name. */
	onShelf(): string[] {
		return this.#db
			.prepare("SELECT 'nothing' AS name")
			.all()
			.map((row) => String(row.name));
	}
}
