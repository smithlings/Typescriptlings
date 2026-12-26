import assert from "node:assert/strict";
import { test } from "node:test";
import { bannedAmong, canPost, isKnownSpammer } from "./moderation.ts";

const banned = new Set(["u666", "u13"]);
const isBanned = async (id: string): Promise<boolean> => banned.has(id);

test("banned users cannot post and others can", async () => {
	assert.equal(await canPost("u666", isBanned), false, "u666 is banned");
	assert.equal(await canPost("u1", isBanned), true, "u1 is not banned");
});

test("only the banned users are listed", async () => {
	assert.deepEqual(await bannedAmong(["u1", "u666", "u2", "u13"], isBanned), ["u666", "u13"]);
	assert.deepEqual(await bannedAmong(["u1"], isBanned), [], "nobody here is banned");
});

test("the banned users keep their order when the first answer comes last", async () => {
	const slowFirst: typeof isBanned = async (id) => {
		for (let i = 0; id === "u666" && i < 20; i++) await Promise.resolve();
		return isBanned(id);
	};
	assert.deepEqual(await bannedAmong(["u666", "u13"], slowFirst), ["u666", "u13"], "the lookup of u666 took longer than the one of u13");
});

test("a spammer is known when the lookup says so", async () => {
	assert.equal(await isKnownSpammer("u666", isBanned), true);
	assert.equal(await isKnownSpammer("u1", isBanned), false);
});
