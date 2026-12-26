import type { DatabaseSync } from "node:sqlite";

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

export { chooseName };
