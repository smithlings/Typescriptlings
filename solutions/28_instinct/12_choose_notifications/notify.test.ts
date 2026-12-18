import assert from "node:assert/strict";
import { test } from "node:test";
import { type Channel, type Notice, render } from "./notify.ts";

const paid: Notice = { title: "Invoice in_42 paid", text: "Thanks, Ada. We received 120.00 EUR." };

test("each channel has its own shape", () => {
	const want: Record<Channel, string> = {
		email: "Subject: Invoice in_42 paid\n\nThanks, Ada. We received 120.00 EUR.",
		sms: "Invoice in_42 paid: Thanks, Ada. We received 120.00 EUR.",
		slack: "*Invoice in_42 paid*\nThanks, Ada. We received 120.00 EUR.",
	};
	for (const [channel, text] of Object.entries(want) as [Channel, string][]) {
		assert.equal(render(channel, paid), text, `channel ${channel}`);
	}
});

test("a long SMS is cut to 160 characters", () => {
	const long: Notice = { title: "Invoice in_43 overdue", text: "Please pay ".repeat(30) };
	const got = render("sms", long);
	assert.ok(got.length <= 160, `the SMS is ${got.length} characters, want at most 160: the carrier bills it as several messages`);
	assert.ok(got.endsWith("..."), "a cut SMS should end in ...");
});

test("a long email is not cut", () => {
	const long: Notice = { title: "Statement", text: "line\n".repeat(200) };
	assert.ok(render("email", long).endsWith("line\n"));
});
