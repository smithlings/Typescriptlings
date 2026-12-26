import assert from "node:assert/strict";
import { test } from "node:test";
import { aboutPage, homePage } from "./pages.ts";

test("the home page has its heading inside main", async () => {
	const page = String(await homePage(undefined));
	assert.match(page, /<main><h1>Your notes<\/h1><\/main>/);
	assert.match(page, /<title>Home - Notes<\/title>/);
});

test("the nav is links, not text", async () => {
	const page = String(await homePage(undefined));
	assert.ok(
		page.includes('<nav><a href="/">Home</a>'),
		`the page should contain the nav as markup, got:\n${page}\n"&lt;nav&gt;" means the nav was escaped and the browser shows its tags as text`,
	);
	assert.ok(page.includes('<a href="/login">Sign in</a>'), "a visitor who is not signed in should see a Sign in link");
});

test("the signed-in user is shown in the nav on every page", async () => {
	for (const render of [homePage, aboutPage]) {
		const page = String(await render("ada"));
		assert.ok(page.includes("<span>Signed in as ada</span>"), `want "<span>Signed in as ada</span>" in:\n${page}`);
	}
});

test("a user name is text, even when it looks like markup", async () => {
	const page = String(await aboutPage('<img src=x onerror="alert(1)">'));
	assert.ok(!page.includes("<img"), `a user name became a tag, so a script in it would run:\n${page}`);
	assert.ok(page.includes("Signed in as &lt;img"), `want the user name escaped inside the nav, got:\n${page}`);
});
