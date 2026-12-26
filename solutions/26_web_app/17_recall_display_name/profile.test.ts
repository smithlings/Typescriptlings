import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./profile.ts";

async function save(name: string): Promise<{ status: number; shown: string }> {
	const app = createApp();
	const res = await app.request("/profile", { method: "POST", body: new URLSearchParams({ name }) });
	const page = await (await app.request("/profile")).text();
	return { status: res.status, shown: /value="([^"]*)"/.exec(page)?.[1] ?? "" };
}

test("a plain name is saved and shown", async () => {
	assert.deepEqual(await save("Ada Lovelace"), { status: 303, shown: "Ada Lovelace" });
});

test("names a person counts as 12 characters or fewer are accepted", async () => {
	for (const name of ["🇳🇴 Kari Nord", "Jose\u0301 👩‍💻👩‍💻", "👍".repeat(12), "Zoë Ångström"]) {
		const { status } = await save(name);
		assert.equal(status, 303, `${JSON.stringify(name)} fits in 12 characters on screen and was refused with ${status}`);
	}
});

test("13 characters is too long", async () => {
	assert.equal((await save("Ada Lovelace!")).status, 422);
	assert.equal((await save("👍".repeat(13))).status, 422);
});

test("an empty name is refused", async () => {
	assert.equal((await save("   ")).status, 422);
});

test("a refused name comes back as typed, escaped", async () => {
	const app = createApp();
	const res = await app.request("/profile", { method: "POST", body: new URLSearchParams({ name: '"><b>much too long</b>' }) });
	assert.equal(res.status, 422);
	assert.ok((await res.text()).includes('value="&quot;&gt;&lt;b&gt;much too long'));
});
