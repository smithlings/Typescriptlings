import type { DatabaseSync } from "node:sqlite";

function addPoints(db: DatabaseSync, team: string, points: number): number {
	const row = db.prepare("SELECT points FROM teams WHERE name = ?").get(team);
	if (row === undefined) throw new Error(`no team ${team}`);
	const total = Math.min(Number(row.points) + points, 500);
	db.prepare("UPDATE teams SET points = ? WHERE name = ?").run(total, team);
	return total;
}

export { addPoints };
