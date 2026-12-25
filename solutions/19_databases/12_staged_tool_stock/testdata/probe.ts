// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ToolStock } from "../tools.ts";

type All = ToolStock & {
	lend(t: string, p: string, d: string): void;
	whoHad(t: string, d: string): string[];
	history(t: string): { id: number; was: string[] }[];
	correct(id: number, p: string, d: string): void;
};
function start(): All {
	const s = new ToolStock(new DatabaseSync(":memory:")) as unknown as All;
	s.add("saw");
	return s;
}
test("probe: a wrong name with a comma is one name (wrong_names_in_one_text)", () => {
	const s = start();
	s.lend("saw", "Miller, Ann", "2026-05-01");
	const id = s.history("saw")[0]?.id ?? 0;
	s.correct(id, "Bea", "2026-05-02");
	assert.deepEqual(s.history("saw")[0]?.was, ["Miller, Ann"]);
});
test("probe: O'Neill borrows a saw (names_in_the_sql_text)", () => {
	const s = start();
	s.lend("saw", "O'Neill", "2026-05-01");
	assert.deepEqual(s.whoHad("saw", "2026-05-01"), ["O'Neill"]);
});
test("probe: facts, not demands", (t) => {
	const s = start();
	for (let i = 0; i < 2; i++) {
		s.lend("saw", "Ada", "2026-05-01");
		s.bringBack("saw", "2026-05-01");
	}
	t.diagnostic(`Ada twice on one day: ${JSON.stringify(s.whoHad("saw", "2026-05-01"))}`);
	for (const f of ["whoHad", "history"] as const)
		try {
			t.diagnostic(`${f}(ladder): ${JSON.stringify(s[f]("ladder", "2026-05-01"))}`);
		} catch (e) {
			t.diagnostic(`${f}(ladder): ${e}`);
		}
});
