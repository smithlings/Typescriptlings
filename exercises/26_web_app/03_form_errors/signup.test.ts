import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./signup.ts";

function post(fields: Record<string, string>): Promise<Response> {
	return Promise.resolve(createApp().request("/signup", { method: "POST", body: new URLSearchParams(fields) }));
}

test("a good signup is sent on to the welcome page", async () => {
	const res = await post({ email: "ada@example.com", name: "Ada" });
	assert.equal(res.status, 303);
	assert.equal(res.headers.get("location"), "/welcome");
});

test("a bad signup is answered with 422, not success", async () => {
	const res = await post({ email: "ada.example.com", name: "Ada" });
	assert.equal(res.status, 422, `a form with an error answered ${res.status}; scripts and tests read that as "it worked"`);
});

test("the form comes back with what the user typed", async () => {
	const page = await (await post({ email: "ada.example.com", name: "Ada" })).text();
	assert.ok(page.includes('value="ada.example.com"'), `the email field came back as typed? got:\n${page}`);
	assert.ok(page.includes('value="Ada"'), `the name field, which was fine, came back empty:\n${page}`);
});

test("each bad field gets its own message", async () => {
	const page = await (await post({ email: "", name: "  " })).text();
	assert.ok(page.includes("Enter an email address"), `no email error in:\n${page}`);
	assert.ok(page.includes("Enter your name."), `no name error in:\n${page}`);
	const ok = await (await post({ email: "ada@example.com", name: "" })).text();
	assert.ok(!ok.includes("Enter an email address"), "a good email should not get an error");
});

test("a typed value cannot break out of its attribute", async () => {
	const page = await (await post({ email: '"><script>alert(1)</script>', name: "" })).text();
	assert.ok(!page.includes("<script>"), `the email closed its attribute and added a tag:\n${page}`);
	assert.ok(page.includes('value="&quot;&gt;&lt;script&gt;'), `want the email escaped inside value="...", got:\n${page}`);
});
