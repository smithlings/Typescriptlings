import assert from "node:assert/strict";
import { test } from "node:test";
import { nothingFound } from "./code.ts";

test("the archive gets back what was typed", () => {
	for (const words of ["Tom & Jerry", "50% off", 'a"><script>', "a+b", "Größe #1"]) {
		const page = String(nothingFound(words));
		const href = (/href="([^"]*)"/.exec(page)?.[1] ?? "").replaceAll("&#39;", "'").replaceAll("&amp;", "&");
		assert.equal(new URL(href, "http://village.example").searchParams.get("q"), words);
		assert.ok(!page.includes("<script>"));
	}
});
