// The program that runs on the servers now, and the kinds of steps. Do not change this file.
import type { DatabaseSync } from "node:sqlite";

/** What a program does with the table of members. A number can be missing, and then it is null. */
export interface Members {
	/** Returns the id of the new member. */
	add(name: string, number: string | null): number;
	numberOf(id: number): string | null;
	change(id: number, number: string | null): void;
}

/** A server calls this once when it starts, and then works with the result until it is replaced. */
export type Program = (db: DatabaseSync) => Members;

export type Step =
	/** Changes the database in one transaction. It can hold several statements. */
	| { sql: string }
	/** One statement that runs again and again, until it changes no row. The servers work in between. */
	| { repeat: string }
	/** Puts this program on the servers, one after the other. Until the last one has it, both programs work. */
	| { rollOut: Program };

export const currentProgram: Program = (db) => ({
	add: (name, number) => Number(db.prepare("INSERT INTO members (name, fax) VALUES (?, ?)").run(name, number).lastInsertRowid),
	numberOf: (id) => (db.prepare("SELECT fax FROM members WHERE id = ?").get(id)?.fax ?? null) as string | null,
	change: (id, number) => void db.prepare("UPDATE members SET fax = ? WHERE id = ?").run(number, id),
});
