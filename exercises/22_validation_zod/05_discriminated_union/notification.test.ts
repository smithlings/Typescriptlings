import assert from "node:assert/strict";
import { test } from "node:test";
import { Notification, summary } from "./notification.ts";

test("each channel is summarised with its own fields", () => {
	assert.equal(
		summary(Notification.parse({ channel: "email", to: "ada@example.com", subject: "Invoice" })),
		"email to ada@example.com: INVOICE",
	);
	assert.equal(summary(Notification.parse({ channel: "sms", phone: "+351912345678" })), "sms to +351912345678");
});

test("a case missing its own fields is refused", () => {
	assert.equal(Notification.safeParse({ channel: "sms" }).success, false, "an SMS needs a phone number");
	assert.equal(Notification.safeParse({ channel: "email", phone: "+351912345678" }).success, false, "an email needs an address");
});
