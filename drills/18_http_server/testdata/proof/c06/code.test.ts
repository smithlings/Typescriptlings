import assert from "node:assert/strict";
import { test } from "node:test";
import { phoneList } from "./code.ts";

test("small letters and accents come after Z", () => {
	const list = phoneList(["Zimmer", "Özdemir", "de Vries", "Adler", "Ångström"].map((family) => ({ family, phone: "1" })));
	assert.deepEqual(list, ["Adler, 1", "Zimmer, 1", "de Vries, 1", "Ångström, 1", "Özdemir, 1"]);
	const names = ["Zimmer", "Özdemir", "de Vries", "Adler", "Ångström"].toSorted(new Intl.Collator("en").compare);
	assert.deepEqual(names, ["Adler", "Ångström", "de Vries", "Özdemir", "Zimmer"]);
});
