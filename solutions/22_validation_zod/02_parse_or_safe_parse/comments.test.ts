import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { loadSettings, postComment } from "./comments.ts";

test("a valid comment is created, with its text trimmed", () => {
	assert.deepEqual(postComment({ postId: "p1", text: "  nice post  " }), { status: 201, body: { postId: "p1", text: "nice post" } });
});

test("a bad comment is a 400 that says what is wrong", () => {
	const reply = postComment({ postId: "p1", text: "   " });
	assert.equal(reply.status, 400, "a client's bad input should not throw");
	assert.match(JSON.stringify(reply.body), /text/);
});

test("bad settings stop startup with a ZodError", () => {
	assert.throws(() => loadSettings({ region: "mars", maxUploadMb: 10 }), z.ZodError);
});
