import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp, Store } from "./feedback.ts";

const t0 = new Date("2026-03-01T10:00:00Z");

async function list(app: ReturnType<typeof createApp>): Promise<string> {
	return (await app.request("/feedback")).text();
}

function post(app: ReturnType<typeof createApp>, text: string): Promise<Response> {
	return Promise.resolve(app.request("/feedback", { method: "POST", body: new URLSearchParams({ text }) }));
}

test("the list shows what is in the store it was given", async () => {
	const store = new Store();
	store.add({ text: "love it", at: new Date("2026-03-01T08:30:00Z") });
	assert.equal(await list(createApp({ store, now: () => t0 })), "<ul><li>love it (2026-03-01 08:30)</li></ul>");
});

test("a posted message is stamped with the app's clock", async () => {
	const app = createApp({ store: new Store(), now: () => t0 });
	const res = await post(app, "dark mode please");
	assert.equal(res.status, 303);
	assert.equal(
		await list(app),
		"<ul><li>dark mode please (2026-03-01 10:00)</li></ul>",
		"the clock passed to createApp says 2026-03-01 10:00",
	);
});

test("two apps with their own stores do not share messages", async () => {
	const a = createApp({ store: new Store(), now: () => t0 });
	const b = createApp({ store: new Store(), now: () => t0 });
	await post(a, "only in a");
	assert.equal(await list(b), "<ul></ul>");
});

test("an empty message is refused", async () => {
	assert.equal((await post(createApp({ store: new Store(), now: () => t0 }), " ")).status, 422);
});
