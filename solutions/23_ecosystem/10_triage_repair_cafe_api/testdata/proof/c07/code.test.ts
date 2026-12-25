import assert from "node:assert/strict";
import { test } from "node:test";
import Type from "typebox";
import Schema from "typebox/schema";
import { answer } from "./code.ts";

const fields = { item: Type.String(), done: Type.Boolean() };
const body = async () => answer({ item: "lamp", done: true, minutes: 20 }).json();

test("fine if their schema says nothing about other keys", async () => {
	assert.ok(Schema.Compile(Type.Object(fields)).Check(await body()));
});

test("an error page if their schema refuses other keys", async () => {
	assert.ok(!Schema.Compile(Type.Object(fields, { additionalProperties: false })).Check(await body()));
});
