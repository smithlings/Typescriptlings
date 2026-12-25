// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { campsiteApp } from "../app.ts";
import { SCHEMA } from "../prices.ts";

test("probe: COMMIT fails, and nobody has a confirmation (mail_inside_after_a_check)", async () => {
	const db = new DatabaseSync(":memory:");
	db.exec(SCHEMA);
	db.exec("INSERT INTO pitches VALUES ('B1', 'wood', 1900)");
	const real = db.exec.bind(db);
	db.exec = (sql: string): void => {
		if (/^\s*COMMIT/i.test(sql)) throw new Error("disk I/O error");
		real(sql);
	};
	let mails = 0;
	const app = campsiteApp({
		db,
		sendMail: () => {
			mails++;
		},
		log: () => {},
	});
	const body = JSON.stringify({ guest: "A", email: "a@b", pitch: "B1", arrival: "2027-05-28", nights: 1 });
	const res = await app.request("/bookings", { method: "POST", headers: { "content-type": "application/json" }, body });
	assert.equal(res.status, 500);
	assert.equal(mails, 0, "the booking was not saved, and the guest has a confirmation");
});
