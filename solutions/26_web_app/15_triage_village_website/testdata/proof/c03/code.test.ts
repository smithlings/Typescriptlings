import assert from "node:assert/strict";
import { test } from "node:test";
import { resultPage } from "./code.ts";

test("a notice with a tag reaches the page as a tag", () => {
	const page = String(resultPage("Bicycle", ["Bicycle <img src=x onerror=alert(1)>", "Cat"]));
	assert.ok(page.includes("<mark>Bicycle</mark> <img src=x onerror=alert(1)>"));
	assert.ok(String(resultPage("<b>", [])).includes("&lt;b&gt;"));
});
