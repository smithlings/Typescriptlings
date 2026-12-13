import assert from "node:assert/strict";
import { test } from "node:test";
import { avatarFor, DEFAULT_AVATAR } from "./avatar.ts";

test("a downloaded avatar is used", async () => {
	assert.equal(await avatarFor("u1", async (id) => `https://example.com/a/${id}.png`), "https://example.com/a/u1.png");
});

test("a failed download falls back to the default", async () => {
	const failing = async (): Promise<string> => {
		throw new Error("503 from CDN");
	};
	assert.equal(await avatarFor("u1", failing), DEFAULT_AVATAR, "the rejection escaped the try: return await it");
});
