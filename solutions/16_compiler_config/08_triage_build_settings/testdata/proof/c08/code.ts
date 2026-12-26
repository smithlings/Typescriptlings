import { DatabaseSync } from "node:sqlite";

const TICKETS = "CREATE TABLE IF NOT EXISTS tickets (id INTEGER PRIMARY KEY, seat TEXT NOT NULL) STRICT";

function openTickets(env: NodeJS.ProcessEnv): DatabaseSync {
	const db = new DatabaseSync(env.DATABASE_FILE ?? "practice.sqlite");
	db.exec(TICKETS);
	return db;
}

export { openTickets };
