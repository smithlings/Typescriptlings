import type { DatabaseSync } from "node:sqlite";

function bookVehicle(db: DatabaseSync, sailing: number, cm: number): boolean {
	const take = db.prepare("UPDATE sailings SET free_cm = free_cm - ? WHERE id = ? AND free_cm >= ?");
	const { changes } = take.run(cm, sailing, cm);
	return changes === 1;
}

export { bookVehicle };
