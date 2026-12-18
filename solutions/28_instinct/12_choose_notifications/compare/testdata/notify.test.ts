import assert from "node:assert/strict";
import { test } from "node:test";
import { render } from "./notify.ts";

test("push: title, newline, text", () => {
	assert.equal(render("push", { title: "Paid", text: "in_42" }), "Paid\nin_42");
});

test("push is cut at 100 characters", () => {
	const got = render("push", { title: "Overdue", text: "x".repeat(200) });
	assert.equal(got.length, 100);
	assert.ok(got.endsWith("..."));
});

test("sms and push carry ASCII only, other channels keep accents", () => {
	const notice = { title: "Paye\u0301", text: "Zoe\u0301 \u{1F389}" };
	assert.equal(render("sms", notice), "Paye: Zoe ");
	assert.equal(render("push", notice), "Paye\nZoe ");
	assert.equal(render("slack", notice), "*Paye\u0301*\nZoe\u0301 \u{1F389}");
});
