import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { campsiteApp, type Mail } from "./app.ts";
import { importPrices, SCHEMA } from "./prices.ts";

/** The campsite in the week after Whitsun. */
function campsite(mailServer: { down?: Error } = {}, file = ":memory:") {
	const db = new DatabaseSync(file);
	db.exec(SCHEMA);
	db.exec("INSERT INTO pitches VALUES ('A1', 'lake', 2400), ('A2', 'lake', 2400), ('B1', 'wood', 1900), ('B2', 'wood', 1900)");
	db.exec("INSERT INTO extras VALUES ('firewood', 700), ('breakfast', 950)");
	const mails: Mail[] = [];
	const logged: unknown[] = [];
	const sendMail = (mail: Mail): void => {
		if (mailServer.down !== undefined) throw mailServer.down;
		mails.push(mail);
	};
	const app = campsiteApp({ db, sendMail, log: (err) => logged.push(err) });

	return {
		db,
		mails,
		logged,
		async book(guest: string, extras: Record<string, number> | [string, number][] = {}, pitch = "B1"): Promise<number> {
			const body = {
				guest,
				email: `${guest.toLowerCase()}@example.com`,
				pitch,
				arrival: "2027-05-28",
				nights: 2,
				extras: (Array.isArray(extras) ? extras : Object.entries(extras)).map(([extra, quantity]) => ({ extra, quantity })),
			};
			const headers = { "content-type": "application/json" };
			return (await app.request("/bookings", { method: "POST", headers, body: JSON.stringify(body) })).status;
		},
		/** Guest and extras, as the reception sees them. */
		async list(): Promise<string[]> {
			const rows = (await (await app.request("/bookings?from=2027-05-01")).json()) as { guest: string; extras: string[] }[];
			return rows.map((row) => [row.guest, ...row.extras].join(", "));
		},
		confirmed: () => mails.map((mail) => mail.to),
	};
}

test("a guest whose booking was not saved gets no confirmation", async () => {
	const { book, list, confirmed } = campsite();
	await book("Castillo", { canoe: 1 });
	await book("Lindqvist", { firewood: 2, canoe: 1 });
	assert.deepEqual(await list(), [], "there are no canoes any more, so neither can be saved as it was ordered");
	assert.deepEqual(confirmed(), [], "these guests have a confirmation and are not in the list");
});

test("a booking that was not saved is no success", async () => {
	const { book, list, logged } = campsite();
	const status = await book("Lindqvist", { firewood: 2, canoe: 1 });
	assert.deepEqual(await list(), [], "the booking could not be saved as it was ordered");
	assert.ok(status >= 400, `nothing was saved, and the website was told ${status}`);
	if (status >= 500) assert.equal(logged.length, 1, "an error of the server is logged once");
});

test("the next booking after a failed one works", async () => {
	const { book, list, confirmed } = campsite();
	await book("Castillo", { canoe: 1 });
	assert.equal(await book("Moreau", { firewood: 1 }), 201);
	assert.deepEqual(await list(), ["Moreau, 1 x firewood"]);
	assert.deepEqual(confirmed(), ["moreau@example.com"]);
});

test("a booking is confirmed once and is in the list with its extras", async () => {
	const { book, list, mails } = campsite();
	assert.equal(await book("Okafor"), 201);
	assert.equal(await book("Nakamura", { breakfast: 2, firewood: 1 }), 201);
	assert.deepEqual(await list(), ["Nakamura, 2 x breakfast, 1 x firewood", "Okafor"]);
	assert.equal(mails.length, 2);
	assert.match(mails[0]?.text ?? "", /^LK-\w+: pitch B1 from 2027-05-28 for 2 nights is yours, Okafor\.$/);
});

test("a booking for a pitch that is closed is not confirmed either", async () => {
	const { book, list, confirmed } = campsite();
	const status = await book("Haddad", { firewood: 1 }, "C4");
	assert.deepEqual(await list(), [], "there is no pitch C4 any more");
	assert.deepEqual(confirmed(), [], "this guest has a confirmation and is not in the list");
	assert.ok(status >= 400, `nothing was saved, and the website was told ${status}`);
});

test("an order that names the same extra twice is saved and confirmed, or neither", async () => {
	const { book, list, confirmed } = campsite();
	const order: [string, number][] = [
		["firewood", 1],
		["firewood", 2],
	];
	const status = await book("Silva", order);
	const saved = (await list()).length;
	assert.equal(confirmed().length, saved, `${saved} in the list, ${confirmed().length} confirmed`);
	assert.equal(status === 201, saved === 1, `${saved} in the list, and the website was told ${status}`);
});

test("a booking that is refused at the very end is not confirmed", async (t) => {
	const dir = mkdtempSync(join(tmpdir(), "campsite-"));
	const file = join(dir, "campsite.db");
	const { db, book, list, confirmed } = campsite({}, file);
	const backup = new DatabaseSync(file);
	t.after(() => {
		backup.close();
		db.close();
		rmSync(dir, { recursive: true });
	});
	// While the backup reads, SQLite accepts each INSERT and refuses the COMMIT: "database is locked".
	backup.exec("BEGIN");
	backup.prepare("SELECT * FROM bookings").all();
	const status = await book("Petrov", { firewood: 1 });
	backup.exec("COMMIT");
	assert.deepEqual(await list(), [], "the database refused to save this booking");
	assert.deepEqual(confirmed(), [], "this guest has a confirmation and is not in the list");
	assert.ok(status >= 400, `nothing was saved, and the website was told ${status}`);
	assert.equal(await book("Moreau", { firewood: 1 }), 201, "the backup is over");
	assert.deepEqual(await list(), ["Moreau, 1 x firewood"]);
});

test("a booking that is saved counts, even if the mail server is down", async () => {
	const down = new Error("mail server: connection refused");
	const { book, list, logged } = campsite({ down });
	const status = await book("Okafor", { breakfast: 1 });
	assert.deepEqual(await list(), ["Okafor, 1 x breakfast"], "the pitch is free and breakfast is on offer");
	assert.equal(status, 201, "the booking is in the list, and the website says that nothing was booked");
	assert.deepEqual(logged, [down], "the reception has to hear that this guest got no mail");
});

test("a price list with an unknown pitch changes no booking", async () => {
	const { db, book, list } = campsite();
	await book("Brandt", {}, "B2");
	const prices = [
		{ pitch: "B2", nightCents: 2100 },
		{ pitch: "B9", nightCents: 2100 },
	];
	assert.throws(() => importPrices(db, prices), /no pitch B9/);
	assert.deepEqual(await list(), ["Brandt"]);
});
