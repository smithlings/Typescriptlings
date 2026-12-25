import type { DatabaseSync } from "node:sqlite";

async function bookCabin(db: DatabaseSync, sailing: number, pay: () => Promise<void>): Promise<boolean> {
	const row = db.prepare("SELECT cabins FROM sailings WHERE id = ?").get(sailing);
	const free = Number(row?.cabins ?? 0);
	if (free === 0) return false;

	await pay();
	db.prepare("UPDATE sailings SET cabins = ? WHERE id = ?").run(free - 1, sailing);
	return true;
}

export { bookCabin };
