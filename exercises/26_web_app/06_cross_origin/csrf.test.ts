import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./csrf.ts";

const target = "https://app.example.com";

async function transfer(headers: Record<string, string>): Promise<{ status: number; balance: string }> {
	const app = createApp();
	const res = await app.request(`${target}/transfer`, {
		method: "POST",
		headers,
		body: new URLSearchParams({ amount: "40" }),
	});
	const balance = await (await app.request(`${target}/balance`)).text();
	return { status: res.status, balance };
}

test("a form on the app's own pages can post", async () => {
	assert.deepEqual(await transfer({ "sec-fetch-site": "same-origin", origin: target }), { status: 303, balance: "60" });
});

test("a form on another site is refused and changes nothing", async () => {
	const got = await transfer({ "sec-fetch-site": "cross-site", origin: "https://evil.invalid" });
	assert.deepEqual(got, { status: 403, balance: "100" });
});

test("a page on a sibling subdomain is refused", async () => {
	const got = await transfer({ "sec-fetch-site": "same-site", origin: "https://blog.example.com" });
	assert.deepEqual(
		got,
		{ status: 403, balance: "100" },
		"a page on blog.example.com moved money on app.example.com; anyone who can publish on any subdomain could do it",
	);
});

test("a request the user started from the address bar passes", async () => {
	assert.equal((await transfer({ "sec-fetch-site": "none" })).status, 303);
});

test("an older browser is judged by Origin", async () => {
	assert.equal((await transfer({ origin: target })).status, 303);
	assert.equal((await transfer({ origin: "https://evil.invalid" })).status, 403);
	assert.equal((await transfer({ origin: "https://blog.example.com" })).status, 403);
});

test("a client that is not a browser passes", async () => {
	assert.equal((await transfer({})).status, 303);
});

test("GET passes from anywhere", async () => {
	const res = await createApp().request(`${target}/balance`, { headers: { "sec-fetch-site": "cross-site" } });
	assert.equal(res.status, 200);
});
