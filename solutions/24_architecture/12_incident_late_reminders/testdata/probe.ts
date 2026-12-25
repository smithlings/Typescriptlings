// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { planReminders } from "../job.ts";
import { Mailer } from "../mailer.ts";
import { SalonStore, SCHEMA } from "../store.ts";

async function night(count: number): Promise<Record<string, number>> {
	const db = new DatabaseSync(":memory:");
	db.exec(SCHEMA);
	db.exec("INSERT INTO customers VALUES (1, 'Mia', 'mia@example.com')");
	const book = db.prepare("INSERT INTO appointments (customer_id, day, time) VALUES (1, '2027-03-02', '10:30')");
	for (let i = 0; i < count; i++) book.run();
	let now = Temporal.ZonedDateTime.from("2027-02-28T23:30[Europe/Vienna]");
	const times: Record<string, number> = {};
	const mailer = new Mailer({
		post: async (m) => {
			times[m.send_at] = (times[m.send_at] ?? 0) + 1;
		},
		pause: async (ms) => {
			now = now.add({ milliseconds: ms });
		},
	});
	await planReminders({ store: new SalonStore(db), mailer, clock: () => now, log: () => {} });
	return times;
}
for (const count of [223, 600, 3500])
	test(`probe: ${count} mails (after_midnight_is_today breaks at 541, the_next_nine_o_clock at 3421)`, async () => {
		assert.deepEqual(await night(count), { "2027-03-01T09:00:00+01:00": count });
	});
