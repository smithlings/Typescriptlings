import assert from "node:assert/strict";
import { test } from "node:test";
import Schema from "typebox/schema";
import { Answer, answer } from "./code.ts";

test("a repair without a helper fits the printed schema", async () => {
	const text = await answer({ item: "toaster", helper: undefined }).text();
	assert.equal(text, '{"item":"toaster"}');
	const app = Schema.Compile(JSON.parse(JSON.stringify(Answer)));
	assert.ok(app.Check(JSON.parse(text)));
	assert.ok(!app.Check({ item: "toaster", helper: null }));
});
