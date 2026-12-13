import assert from "node:assert/strict";
import { test } from "node:test";
import { startDraft } from "./draft.ts";

test("editing a draft's nested fields leaves the saved post alone", () => {
	const saved = { title: "Hello", tags: ["intro"], author: { name: "Ada" } };
	const draft = startDraft(saved);
	draft.tags.push("draft");
	draft.author.name = "Grace";
	assert.deepEqual(saved, { title: "Hello", tags: ["intro"], author: { name: "Ada" } }, "spread copies only the top level");
});
