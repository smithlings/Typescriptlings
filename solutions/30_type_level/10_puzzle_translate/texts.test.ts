import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { openTexts as typed } from "./texts.ts";

/** The first tests only run the code, so they also run while its types are not finished. */
type Translate = (language: string, text: string, values?: Record<string, string | number>) => string;
const openTexts = typed as unknown as (files: Record<string, unknown>) => Translate;

const en = { greeting: "Hello {name}!", seats: "{count} seats for {film}", closed: "Closed today" };
const de = { greeting: "Hallo {name}!", seats: "{film}: {count} Pl\u00e4tze", closed: "Heute geschlossen" };

function complaint(files: Record<string, unknown>): string {
	try {
		openTexts(files);
	} catch (err) {
		assert.ok(Error.isError(err), "this was thrown, and it is no Error");
		return err.message;
	}
	return "";
}

test("each language has its own order and its own words", () => {
	const translate = openTexts({ en, de });
	assert.equal(translate("en", "greeting", { name: "Ada" }), "Hello Ada!");
	assert.equal(translate("en", "seats", { count: 2, film: "Alien" }), "2 seats for Alien");
	assert.equal(translate("de", "seats", { count: 0, film: "Alien" }), "Alien: 0 Pl\u00e4tze");
	assert.equal(translate("de", "closed"), "Heute geschlossen");
	assert.equal(translate("de", "greeting", { name: "" }), "Hallo !");
});

test("a place with a name that nobody has is found at the start", () => {
	const said = complaint({ en, de: { ...de, greeting: "Hallo {vorname}!" } });
	assert.notEqual(said, "", 'the program started, and the next German customer reads "Hallo {vorname}!"');
	assert.match(said, /\bde\b/);
	assert.match(said, /greeting/);
	assert.doesNotMatch(said, /\ben\b|seats|closed/, "the message names something that is all right");
});

test("a text that is not there, or is none, is found at the start", () => {
	for (const seats of [undefined, null, 7, ["{count}", "{film}"], { text: "{count} {film}" }])
		assert.match(complaint({ en, de: { ...de, seats } }), /seats/, `seats in de.json is ${JSON.stringify(seats)}`);
	for (const file of [null, "", [], {}]) assert.match(complaint({ en: file, de }), /\ben\b/, `en.json holds ${JSON.stringify(file)}`);
});

test("a text that leaves out a value is found at the start", () => {
	assert.match(complaint({ en: { ...en, seats: "Seats for {film}" }, de }), /seats/, "nobody would learn how many seats there are");
	assert.match(complaint({ en: { ...en, closed: "Closed, {name}" }, de }), /closed/);
	assert.match(complaint({ en, de: { ...de, greeting: "Hallo {Name}!" } }), /greeting/, "{Name} is not {name}");
	assert.match(complaint({ en, de: { ...de, greeting: "Hallo {name} {Nachname}!" } }), /greeting/, "nobody has a value for {Nachname}");
});

test("one error names all mistakes of all languages", () => {
	const said = complaint({
		en: { ...en, closed: null },
		de: { greeting: "Hallo {vorname}!", closed: "Zu" },
		fr: { ...en, seats: "{film}" },
	});
	for (const mistake of [
		/\ben\b.*closed|closed.*\ben\b/,
		/\bde\b.*greeting|greeting.*\bde\b/,
		/\bde\b.*seats|seats.*\bde\b/,
		/\bfr\b.*seats|seats.*\bfr\b/,
	])
		assert.match(said.replaceAll("\n", " "), mistake, `the message was:\n${said}`);
});

test("texts that the program does not use, and places used twice, are no mistake", () => {
	const translate = openTexts({ en: { ...en, old: "{whatever}", greeting: "{name}, {name}! 5 > 3 {} { name } {1}" } });
	assert.equal(translate("en", "greeting", { name: "Bo" }), "Bo, Bo! 5 > 3 {} { name } {1}");
});

test("a value arrives as it is", () => {
	const translate = openTexts({ en, de });
	for (const film of ["{count}", "{film}", "$&", "$1 $$", "\\", "<b>"]) {
		assert.equal(translate("en", "seats", { count: 2, film }), `2 seats for ${film}`);
		assert.equal(translate("en", "seats", { film, count: 2 }), `2 seats for ${film}`);
		assert.equal(translate("de", "seats", { count: 2, film }), `${film}: 2 Pl\u00e4tze`);
	}
});

const head = `import { openTexts } from "./texts.ts";
declare const en: unknown;
const translate = openTexts({ en, de: JSON.parse("{}") });
export const used = [translate];
`;

test("a call has to fit its text", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}translate("en", "greeting", { name: "Ada" });\ntranslate("de", "seats", { film: "Alien", count: 2 });` },
		{ accepts: `${head}export const text: string = translate("en", "closed");` },
		{ refuses: `${head}translate("en", "greeting");`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "greeting", {});`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "greeting", { nmae: "Ada" });`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "seats", { count: 2 });`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "greeting", { name: "Ada", count: 2 });`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "greeting", { name: undefined });`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "greeting", { name: null });`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "greeting", { name: ["Ada"] });`, at: 'translate("en"' },
		{
			refuses: `${head}declare const text: "greeting" | "closed";\ntranslate("en", text);`,
			at: 'translate("en"',
			why: "If it is the greeting, the name is missing.",
		},
		{ refuses: `${head}translate("en", "closed", { name: "Ada" });`, at: 'translate("en"' },
		{ refuses: `${head}translate("en", "welcome");`, at: 'translate("en"' },
		{ refuses: `${head}translate("fr", "closed");`, at: 'translate("fr"', why: "There is no French file." },
	]));

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, {
		why: "a customer reads what comes out",
		allow: { cast: "openTexts" },
	}));
