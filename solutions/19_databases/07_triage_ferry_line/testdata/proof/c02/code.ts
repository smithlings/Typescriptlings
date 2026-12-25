import type { DatabaseSync } from "node:sqlite";

async function yearReport(db: DatabaseSync, year: number) {
	const query = db.prepare(`
		SELECT route, count(*) AS bookings, sum(cents) AS cents
		FROM bookings WHERE year = ? GROUP BY route ORDER BY route
	`);
	return query.all(year);
}

export { yearReport };
