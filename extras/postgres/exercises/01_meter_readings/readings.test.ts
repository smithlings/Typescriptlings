import assert from "node:assert/strict";
import { test } from "node:test";
import { database, headStart, inUse, within } from "../../_kit/postgres.ts";
import { addReading, findReadings, type Reading } from "./readings.ts";

const TABLE = `CREATE TABLE readings (
	id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	meter   text          NOT NULL,
	read_on date          NOT NULL,
	kwh     numeric(12,3) NOT NULL
)`;

test("a reading is stored and gets the next id, a number", async (t) => {
	const db = await database(t, TABLE);
	const pool = db.pool();
	assert.equal(await addReading(pool, "mill 3", "2026-03-01", 1204.5), 1);
	assert.equal(await addReading(pool, "O'Neill's roof", "2026-03-02", 0), 2);
	assert.deepEqual(await db.query("SELECT concat_ws(' | ', id, meter, read_on, kwh) AS line FROM readings ORDER BY id"), [
		{ line: "1 | mill 3 | 2026-03-01 | 1204.500" },
		{ line: "2 | O'Neill's roof | 2026-03-02 | 0.000" },
	]);
});

test("the readings come back as they were typed in, by day and then by id", async (t) => {
	const pool = (await database(t, TABLE)).pool();
	const typed: Omit<Reading, "id">[] = [
		{ meter: "mill 3", readOn: "2026-03-01", kwh: 1204.5 },
		{ meter: 'house "Rose", left', readOn: "2025-12-31", kwh: 99999999.125 },
		{ meter: "back\\slash", readOn: "2026-03-01", kwh: 0 },
		{ meter: "nobody asks for this one", readOn: "2026-01-01", kwh: 7 },
		{ meter: "mill 3", readOn: "2026-02-01", kwh: 1100.001 },
	];
	const all: Reading[] = [];
	for (const r of typed) all.push({ id: await addReading(pool, r.meter, r.readOn, r.kwh), ...r });
	const found = await findReadings(pool, ["mill 3", "back\\slash", "unknown", 'house "Rose", left', "mill 3"]);
	assert.deepEqual(found, [all[1], all[4], all[0], all[2]]);
	const sum = found.reduce((sum, r) => sum + r.kwh, 0);
	assert.equal(sum, 100002303.626, "the sum of the four readings");
});

test("the day is the same in every time zone", async (t) => {
	const pool = (await database(t, TABLE)).pool();
	const home = process.env.TZ;
	t.after(() => {
		if (home === undefined) delete process.env.TZ;
		else process.env.TZ = home;
	});
	for (const zone of ["Pacific/Auckland", "America/Los_Angeles", "UTC"]) {
		process.env.TZ = zone;
		// On the last day, the clocks in Auckland go forward.
		for (const day of ["2026-01-01", "2026-06-30", "2026-09-27"]) {
			await addReading(pool, `${zone} ${day}`, day, 1);
			const [reading] = await findReadings(pool, [`${zone} ${day}`]);
			assert.equal(reading?.readOn, day, `typed in and asked for on a computer in the zone ${zone}`);
		}
	}
});

// Before each statement of addReading, somebody else adds a reading.
test("the id is that of the own reading, also when somebody else adds one", async (t) => {
	const db = await database(t, TABLE);
	const others = db.pool({ application_name: "somebody else", max: 20 });
	const added: Promise<unknown>[] = [];
	const pool = db.pool({
		async before() {
			const adding = others.query("INSERT INTO readings (meter, read_on, kwh) VALUES ('of somebody else', '2026-03-01', 5)");
			added.push(adding);
			await headStart(db, "somebody else", adding);
		},
	});
	const id = await within(30_000, addReading(pool, "mill 3", "2026-03-01", 1204.5), "addReading was not ready after 30 seconds");
	await Promise.all(added);
	const [stored] = await db.query<{ meter: string }>("SELECT meter FROM readings WHERE id = $1", [id]);
	assert.equal(stored?.meter, "mill 3", `addReading stored a reading of mill 3 and returned ${id}, which belongs to another one`);
});

test("the list of meters can be empty or very long", async (t) => {
	const pool = (await database(t, TABLE)).pool();
	const id = await addReading(pool, "house 4711", "2026-03-01", 12);
	assert.deepEqual(await findReadings(pool, []), [], "nobody asked for a meter");
	const many = Array.from({ length: 70_000 }, (_, i) => `house ${i}`);
	assert.deepEqual(await findReadings(pool, many), [{ id, meter: "house 4711", readOn: "2026-03-01", kwh: 12 }]);
});

test("ten people share two connections", async (t) => {
	const pool = (await database(t, TABLE)).pool({ max: 2 });
	const work = Array.from({ length: 10 }, async (_, i) => {
		const id = await addReading(pool, `house ${i}`, "2026-03-01", i);
		assert.deepEqual(await findReadings(pool, [`house ${i}`]), [{ id, meter: `house ${i}`, readOn: "2026-03-01", kwh: i }]);
	});
	await within(30_000, Promise.all(work), "ten calls on two connections were not ready after 30 seconds");
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
});

test("an error of the database reaches the caller", async (t) => {
	const pool = (await database(t, "CREATE TABLE something_else (id int)")).pool();
	await assert.rejects(addReading(pool, "mill 3", "2026-03-01", 1), /relation "readings" does not exist/);
	await assert.rejects(findReadings(pool, ["mill 3"]), /relation "readings" does not exist/);
});
