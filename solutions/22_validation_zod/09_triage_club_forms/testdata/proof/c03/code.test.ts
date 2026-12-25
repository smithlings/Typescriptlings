import assert from "node:assert/strict";
import { test } from "node:test";
import { importOld } from "./code.ts";

import { z } from "zod";

const row = (email: string) => ({ name: "Kim", email });

test("a list with the usual addresses is imported whole", () => {
	const rows = ["kim@example.org", "k.o'brien@example.org", "kim+club@example.org"].map(row);
	assert.deepEqual([importOld(rows).members.length, importOld(rows).skipped.length], [3, 0]);
});

test("addresses with other letters are skipped", () => {
	const rows = ["käthe@example.org", "info@münchen.de", "kim@example.org"].map(row);
	assert.deepEqual([importOld(rows).members.length, importOld(rows).skipped.length], [1, 2]);
	assert.ok(rows.every(({ email }) => z.string().includes("@").safeParse(email).success));
});
