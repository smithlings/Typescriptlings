import assert from "node:assert/strict";
import { test } from "node:test";
import { startDraft } from "./draft.ts";

test("editing a draft's nested fields leaves the saved post alone", () => {
	const post = () => ({ title: "Hello", tags: ["intro"], author: { name: "Ada" }, publishedAt: new Date("2026-03-01T09:00:00Z") });
	const saved = post();
	const draft = startDraft(saved);
	draft.tags.push("draft");
	draft.author.name = "Grace";
	assert.ok(draft.publishedAt instanceof Date, `publishedAt is a Date in the saved post and a ${typeof draft.publishedAt} in the draft`);
	draft.publishedAt.setUTCFullYear(2030);
	assert.deepEqual(saved, post(), "spread copies only the top level");
});
