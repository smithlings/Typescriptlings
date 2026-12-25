import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { planReminders } from "./job.ts";
import { Mailer } from "./mailer.ts";
import { SalonStore, SCHEMA } from "./store.ts";

/** The salon with a number of appointments on some days. The clock moves only while the job waits. */
function salon(days: Record<string, number>) {
	const db = new DatabaseSync(":memory:");
	db.exec(SCHEMA);
	const customer = db.prepare("INSERT INTO customers (name, email) VALUES (?, ?) RETURNING id");
	const book = db.prepare("INSERT INTO appointments (customer_id, day, time) VALUES (?, ?, '10:30')");
	for (const [day, count] of Object.entries(days)) {
		for (let i = 1; i <= count; i++) book.run(Number(customer.get(`${day} ${i}`, `${i}@example.com`)?.id), day);
	}

	let now = Temporal.ZonedDateTime.from("2027-01-01T12:00[Europe/Vienna]");
	const posted: { to: string; text: string; send_at: string }[] = [];
	const refused = new Set<string>();
	/** When the provider got each mail. */
	const times: number[] = [];
	const mailer = new Mailer({
		post: async (mail) => {
			if (refused.has(mail.to)) throw new Error("mailbox unknown");
			posted.push(mail);
			times.push(now.epochMilliseconds);
		},
		pause: async (ms) => {
			await new Promise((resolve) => setImmediate(resolve));
			now = now.add({ milliseconds: ms });
		},
	});
	const log: string[] = [];
	return {
		db,
		log,
		refused,
		/** Runs the job at this time, and says how many mails were planned for which time. */
		async night(at: string): Promise<Record<string, number>> {
			now = Temporal.ZonedDateTime.from(`${at}[Europe/Vienna]`);
			posted.length = 0;
			times.length = 0;
			await planReminders({ store: new SalonStore(db), mailer, clock: () => now, log: (line) => log.push(line) });
			const tooSoon = times.filter((time, i) => i > 0 && time - (times[i - 1] ?? 0) < 10_000).length;
			assert.equal(tooSoon, 0, `the provider allows six mails in a minute, and ${tooSoon} came less than ten seconds after the one before`);
			return Object.fromEntries(
				Map.groupBy(posted, (mail) => mail.send_at)
					.entries()
					.map(([time, mails]) => [time, mails.length]),
			);
		},
		posted,
	};
}

test("a short list: everyone hears on the day before", async () => {
	const { night, posted } = salon({ "2027-02-26": 2, "2027-02-27": 5 });
	assert.deepEqual(await night("2027-02-24T23:30"), { "2027-02-25T09:00:00+01:00": 2 });
	assert.equal(
		posted[0]?.text,
		"Dear 2027-02-26 1, we look forward to seeing you tomorrow at 10:30. If you cannot come, please call us today.",
	);
});

test("the night of 28 February: all 223 hear on Monday", async () => {
	const { night } = salon({ "2027-03-02": 223, "2027-03-03": 90 });
	assert.deepEqual(await night("2027-02-28T23:30"), { "2027-03-01T09:00:00+01:00": 223 });
});

test("a list that takes until the morning, or until the next night, is no different", async () => {
	for (const count of [600, 3500, 9000]) {
		const { night } = salon({ "2027-03-02": count });
		assert.deepEqual(await night("2027-02-28T23:30"), { "2027-03-01T09:00:00+01:00": count }, `a list of ${count}`);
	}
});

test("a night that starts later is no different", async () => {
	const { night } = salon({ "2027-03-02": 20 });
	assert.deepEqual(await night("2027-02-28T23:59:30"), { "2027-03-01T09:00:00+01:00": 20 });
});

test("the next night has its own morning", async () => {
	const { night } = salon({ "2027-03-02": 200, "2027-03-03": 3 });
	await night("2027-02-28T23:30");
	assert.deepEqual(await night("2027-03-01T23:30"), { "2027-03-02T09:00:00+01:00": 3 });
});

test("nine o'clock is nine o'clock when the clocks change in that night", async () => {
	const { night } = salon({ "2027-03-29": 200 });
	assert.deepEqual(await night("2027-03-27T23:30"), { "2027-03-28T09:00:00+02:00": 200 });
});

test("no address is no mail, and a refused mail does not stop the others", async () => {
	const { db, night, refused, log } = salon({ "2027-02-26": 4 });
	db.exec("UPDATE customers SET email = NULL WHERE id = 1");
	refused.add("2@example.com");
	assert.deepEqual(await night("2027-02-24T23:30"), { "2027-02-25T09:00:00+01:00": 2 });
	assert.deepEqual(log, ["no reminder for 2027-02-26 2: Error: mailbox unknown", "4 appointments, 2 reminders planned"]);
});
