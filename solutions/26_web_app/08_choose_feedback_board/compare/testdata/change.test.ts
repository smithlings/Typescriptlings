import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp, createStaffApp, Store } from "./feedback.ts";

function filledStore(): Store {
	const store = new Store();
	store.add({ text: "love it", at: new Date("2026-03-01T08:30:00Z") });
	store.add({ text: "dark mode please", at: new Date("2026-03-01T09:15:00Z") });
	return store;
}

test("the staff app shows the same list as the public app", async () => {
	const store = filledStore();
	const pub = createApp({ store, now: () => new Date("2026-03-01T10:00:00Z") });
	const staff = createStaffApp({ store });
	const want = await (await pub.request("/feedback")).text();
	assert.equal(await (await staff.request("/feedback")).text(), want);
	assert.equal(want, "<ul><li>love it (2026-03-01 08:30)</li><li>dark mode please (2026-03-01 09:15)</li></ul>");
});

test("the staff app counts the messages", async () => {
	const staff = createStaffApp({ store: filledStore() });
	assert.equal(await (await staff.request("/feedback/count")).text(), "2");
});

test("the staff app takes no posts", async () => {
	const store = filledStore();
	const res = await createStaffApp({ store }).request("/feedback", { method: "POST", body: new URLSearchParams({ text: "hi" }) });
	assert.equal(res.status, 404, `a POST to the staff app answered ${res.status}, want 404`);
	assert.equal(store.all().length, 2, "a POST to the staff app changed the store");
});

test("the public app answers as before", async () => {
	const store = new Store();
	const app = createApp({ store, now: () => new Date("2026-03-01T10:00:00Z") });
	const res = await app.request("/feedback", { method: "POST", body: new URLSearchParams({ text: "more themes" }) });
	assert.equal(res.status, 303);
	assert.equal(await (await app.request("/feedback")).text(), "<ul><li>more themes (2026-03-01 10:00)</li></ul>");
});
