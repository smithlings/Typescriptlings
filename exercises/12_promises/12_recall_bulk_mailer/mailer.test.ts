import assert from "node:assert/strict";
import { test } from "node:test";
import { Mailer, sendAll, type Transport } from "./mailer.ts";

function transport(): Transport & { delivered: string[] } {
	const delivered: string[] = [];
	return {
		delivered,
		deliver: async (to, subject) => {
			if (to.endsWith(".invalid")) throw new Error(`no mail server for ${to}`);
			delivered.push(`${to}: ${subject}`);
		},
	};
}

test("every recipient gets the release notes", async () => {
	const t = transport();
	const mailer = new Mailer(t, "Release 4.2");
	const report = await sendAll(mailer, ["ada@example.com", "grace@example.com"]);
	assert.deepEqual(report.failed, [], `every send failed: ${JSON.stringify(report.failed)}`);
	assert.deepEqual(report.sent, ["ada@example.com", "grace@example.com"]);
	assert.deepEqual(t.delivered, ["ada@example.com: Release 4.2", "grace@example.com: Release 4.2"]);
	assert.equal(mailer.sent, 2);
});

test("a bad address is reported and the rest are still sent", async () => {
	const mailer = new Mailer(transport(), "Release 4.2");
	const report = await sendAll(mailer, ["ada@example.com", "bob@mail.invalid", "grace@example.com"]);
	assert.deepEqual(report, {
		sent: ["ada@example.com", "grace@example.com"],
		failed: [{ to: "bob@mail.invalid", error: "no mail server for bob@mail.invalid" }],
	});
});
