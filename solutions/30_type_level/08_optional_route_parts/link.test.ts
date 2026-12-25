import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes, type Caller } from "../../../runner/types.ts";
import { link as typed } from "./link.ts";

/** The first tests are about the types. The others only run link, so they also run while its type is not finished. */
const link = typed as never as (route: string, values?: Record<string, string | number | undefined>) => string;

const head = 'import { link } from "./link.ts";\n';
const accepts = (code: string): Caller => ({ accepts: head + code });
const refuses = (code: string, at: string, says: readonly string[] = [], why = ""): Caller => ({ refuses: head + code, at, says, why });

test("a name with a question mark may be left out", () =>
	assertCallers(import.meta.dirname, [
		accepts('link("/:lang?/teams/:team", { team: 7 });'),
		accepts('link("/:lang?/teams/:team", { team: 7, lang: "de" });'),
		accepts('link("/:lang?/teams/:team", { team: 7, lang: undefined });'),
		accepts('link("/:lang?/teams");'),
		accepts('link("/teams/:page?", { page: 2 });'),
		refuses('link("/:lang?/teams/:team", { lang: "de" });', "link(", ["team"]),
		refuses('link("/:lang?/teams/:team");', "link("),
		refuses('link("/:lang?/teams", { long: "de" });', "link("),
		refuses('const query = { long: "de" };\nlink("/:lang?/teams", query);', "link("),
		refuses(
			'link("/:lang?/teams", "de");',
			"link(",
			[],
			"A text has no field lang, so the link would lead to the page without a language.",
		),
	]));

test("a value that is left out takes its slash with it", () => {
	assert.equal(link("/:lang?/teams/:team", { team: 7 }), "/teams/7");
	assert.equal(link("/:lang?/teams/:team", { team: 7, lang: "de" }), "/de/teams/7");
	assert.equal(link("/:lang?/teams/:team", { team: 7, lang: undefined }), "/teams/7", "lang was undefined");
	assert.equal(link("/:lang?/teams/:page?", { page: 0 }), "/teams/0");
	assert.equal(link("/teams/:page?"), "/teams");
	assert.equal(link("/teams/:page?/games"), "/teams/games");
	assert.equal(link("/:lang?"), "/");
	assert.equal(link("/:lang?/teams/:page?"), "/teams", "both were left out");
});

test("a route without names takes no values", () =>
	assertCallers(import.meta.dirname, [
		accepts('link("/teams");'),
		accepts('link("/");'),
		accepts('link("/open/8:30");'),
		refuses('link("/teams", { team: 7 });', "link("),
	]));

test("what worked before still works", async () => {
	await assertCallers(import.meta.dirname, [
		accepts('link("/teams/:team/games/:game", { team: "7", game: 3 });'),
		refuses('link("/teams/:team/games/:game", { team: 7 });', "link(", ["game"]),
		refuses('link("/teams/:team", { team: 7, game: 3 });', "link("),
		refuses('link("/teams/:team", { team: undefined });', "link("),
		...["null", "true", "{}", "[7]"].flatMap((value) => [
			refuses(`link("/teams/:team", { team: ${value} });`, "link("),
			refuses(`link("/:lang?/teams", { lang: ${value} });`, "link("),
		]),
	]);
	assert.equal(link("/teams/:team/games/:game", { team: 0, game: "cup final" }), "/teams/0/games/cup%20final");
	assert.equal(link("/teams/:team", { team: "a/b?c" }), "/teams/a%2Fb%3Fc");
	assert.throws(() => link("/teams/:team", { team: undefined }), Error, "a team that is missing at run time gave a link");
	assert.equal(link("/teams"), "/teams");
	assert.equal(link("/"), "/");
	assert.equal(link("/:lang?/teams/", { lang: "de" }), "/de/teams/", "the slash at the end belongs to the route");
	for (const lang of ["", ".", ".."]) {
		assert.throws(() => link("/:lang?/teams", { lang }), Error, `${JSON.stringify(lang)} gave a link`);
	}
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, {
		why: "every link on the site trusts that its values are there",
		allow: { cast: "link" },
	}));
