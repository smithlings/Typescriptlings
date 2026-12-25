import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes, type Caller } from "../../../runner/types.ts";
import { link as typed } from "./link.ts";

/** The first tests are about the types. The others only run link, so they also run while its type is not finished. */
const link = typed as never as (route: string, values?: Record<string, string | number | undefined>) => string;

const head = 'import { link } from "./link.ts";\n';
const accepts = (code: string): Caller => ({ accepts: head + code });
const refuses = (code: string, at: string, says: readonly string[] = [], why = ""): Caller => ({ refuses: head + code, at, says, why });

test("a route asks for the values that it names", () =>
	assertCallers(import.meta.dirname, [
		accepts('link("/teams/:team", { team: 7 });'),
		accepts('link("/teams/:team/games/:game", { team: "7", game: 3 });'),
		accepts('link("/:year/:month/:day/:place/results", { year: 2026, month: 3, day: 1, place: "Ulm" });'),
		accepts('link("/:team/against/:team", { team: 7 });'),
		refuses('link("/teams/:team/games/:game", { team: 7 });', "link(", ["game"]),
		refuses('link("/teams/:team/games/:game", { game: 3 });', "link(", ["team"]),
		refuses('link("/teams/:team/games/:game");', "link("),
		refuses('link("/teams/:team", { taem: 7 });', "link("),
		refuses('link("/teams/:team", { team: 7, game: 3 });', "link("),
		refuses('link("/teams/:team", { team: undefined });', "link(", [], "This is how /teams/undefined came about."),
		...["null", "true", "{}", "[7]", "new Date()"].map((value) => refuses(`link("/teams/:team", { team: ${value} });`, "link(")),
	]));

test("a colon in the middle of a part is no place for a value", () =>
	assertCallers(import.meta.dirname, [accepts('link("/open/8:30/:team", { team: 7 });')]));

test("the values are put into the route", () => {
	assert.equal(link("/teams/:team/games/:game", { team: 7, game: "cup final" }), "/teams/7/games/cup%20final");
	assert.equal(link("/teams/:team", { team: 0 }), "/teams/0");
	assert.equal(link("/teams/:team-id", { "team-id": 7 }), "/teams/7");
	assert.equal(link("/:team/against/:team", { team: 7 }), "/7/against/7");
});

test("the rest of the route stays as it is", () => {
	assert.equal(link("/teams/:team/", { team: 7 }), "/teams/7/", "the slash at the end belongs to the route");
	assert.equal(link("/open/8:30/:team", { team: 7 }), "/open/8:30/7", "8:30 does not start with a colon");
});

test("a value cannot change where the link leads", () => {
	for (const team of ["a/b", "../admin", "?x=1", "#top", "100%", "%2F", "a&b=c", ":game", "$&", "SV K\u00f6ln", "7 "]) {
		const url = new URL(link("/teams/:team/games/:game", { team, game: 3 }), "https://league.example");
		const [, teams, value = "", ...rest] = url.pathname.split("/");
		assert.deepEqual([teams, ...rest, url.search, url.hash], ["teams", "games", "3", "", ""], `the link for team ${JSON.stringify(team)}`);
		assert.equal(decodeURIComponent(value), team);
	}
});

test("a value that cannot be part of an address throws", () => {
	for (const team of ["", ".", ".."]) {
		assert.throws(() => link("/teams/:team/games", { team }), Error, `${JSON.stringify(team)} gave a link`);
	}
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, {
		why: "every link on the site trusts that its values are there",
		allow: { cast: "link" },
	}));
