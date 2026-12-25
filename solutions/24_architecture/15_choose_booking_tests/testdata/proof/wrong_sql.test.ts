import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { book } from "../../compare/b_changed/hall.ts";
import { SqliteStore } from "../../compare/b_changed/store.ts";

const compare = join(import.meta.dirname, "../../compare");

/** The names of the tests that fail for a design after the change, when the SQL has `<=` for `<`. */
async function failing(design: string): Promise<string[]> {
	const dir = await mkdtemp(join(tmpdir(), "typescriptlings-hall-"));
	try {
		await cp(join(compare, design), dir, { recursive: true });
		await cp(join(compare, "testdata/hall_change.test.ts"), join(dir, "hall.test.ts"));
		const store = await readFile(join(dir, "store.ts"), "utf8");
		assert.ok(store.includes("from_hour < ?"));
		await writeFile(join(dir, "store.ts"), store.replace("from_hour < ?", "from_hour <= ?"));
		const { NODE_TEST_CONTEXT: _, ...env } = process.env;
		const { stdout } = spawnSync(process.execPath, ["--test", "--test-reporter=tap", "hall.test.ts"], { cwd: dir, env, encoding: "utf8" });
		assert.match(stdout, /# tests 9/);
		return [...stdout.matchAll(/^not ok \d+ - (.*)$/gm)].map((match) => match[1] ?? "");
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
}

test("a mistake in the SQL is invisible to the fake, and the real store shows it", async () => {
	assert.deepEqual(await failing("a_changed"), []);
	assert.deepEqual(await failing("b_changed"), ["the next player begins when the last one ends"]);
});

test("two servers never give a member a third booking, or a court twice", async (t) => {
	const dir = await mkdtemp(join(tmpdir(), "typescriptlings-hall-"));
	const [one, two] = [new DatabaseSync(join(dir, "hall.db")), new DatabaseSync(join(dir, "hall.db"))];
	t.after(async () => {
		one.close();
		two.close();
		await rm(dir, { recursive: true, force: true });
	});
	const [here, there] = [new SqliteStore(one), new SqliteStore(two)];
	const ada = { court: 1, day: "2026-07-14", from: 9, to: 10, member: "Ada" };
	/** The other server books just before this one writes. */
	const meanwhile = (work: () => void) => {
		const prepare = one.prepare.bind(one);
		const mock = t.mock.method(one, "prepare", (sql: string) => {
			if (sql.startsWith("INSERT")) {
				mock.mock.restore();
				work();
			}
			return prepare(sql);
		});
	};
	assert.equal(book(here, ada), "booked");
	meanwhile(() => assert.equal(book(there, { ...ada, court: 2 }), "booked"));
	assert.equal(book(here, { ...ada, court: 3 }), "too many");
	meanwhile(() => assert.equal(book(there, { ...ada, court: 4, member: "Ben" }), "booked"));
	assert.equal(book(here, { ...ada, court: 4, member: "Cleo" }), "taken");
	assert.equal(two.prepare("SELECT count(*) AS n FROM bookings").get()?.n, 3);
});
