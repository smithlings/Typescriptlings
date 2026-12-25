import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { css, readTheme } from "./theme.ts";

const head = 'import { css, type Theme } from "./theme.ts";\n';

test("a size without a known unit does not compile", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}css({ gap: "12", title: "2rem" });`, at: "css({", why: "A browser ignores a size without a unit." },
		{ refuses: `${head}css({ gap: "12px", title: "20pt" });`, at: "css({" },
		{ refuses: `${head}css({ gap: "bigpx", title: "2rem" });`, at: "css({", why: "Only a number can stand before the unit." },
		{ refuses: `${head}declare const typed: string;\nexport const theme: Theme = { gap: "12px", title: typed };`, at: "title: typed" },
	]));

test("sizes in px and rem compile", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}css({ gap: "12px", title: "1.5rem" });\ncss({ gap: "0.75rem", title: "31px" });` },
		{ accepts: `${head}declare const n: number;\nexport const theme: Theme = { gap: \`\${n}px\`, title: "2rem" };` },
	]));

test("a theme file is read and written as css", () => {
	assert.equal(css(readTheme('{"gap":"12px","title":"1.5rem"}')), "--gap: 12px;\n--title: 1.5rem;");
	assert.equal(css({ gap: "8px", title: "2rem" }), "--gap: 8px;\n--title: 2rem;");
	assert.equal(readTheme('{"gap":"0px","title":"10.25rem"}').title, "10.25rem");
});

test("a wrong size in the file is refused, and the error says which one", () => {
	const wrong = [
		"12",
		"px",
		"12 px",
		" 12px",
		"12px ",
		"1e3px",
		"0x10px",
		"-4px",
		".5rem",
		"1.px",
		"12pt",
		"12PX",
		"12px;",
		"12px\n",
		"",
		12,
		null,
		["12px"],
	];
	const files = [
		...wrong.map((value) => ["gap", JSON.stringify({ gap: value, title: "2rem" })] as const),
		["title", '{"gap":"12px","title":"big"}'] as const,
		["title", '{"gap":"12px"}'] as const,
	];
	const problems = files.flatMap(([field, text]) => {
		try {
			return [`${text} was accepted: ${JSON.stringify(readTheme(text))}`];
		} catch (err) {
			const [names, namesOther] = [field, field === "gap" ? "title" : "gap"].map((name) => new RegExp(`\\b${name}\\b`).test(String(err)));
			if (!names) return [`${text}: the error does not name ${field}: ${String(err)}`];
			return namesOther ? [`${text}: only ${field} is wrong, and the error names both: ${String(err)}`] : [];
		}
	});
	assert.ok(problems.length === 0, problems.join("\n"));
});

test("a file without an object is refused", () => {
	const accepted = ["null", "7", '"12px"', "[]"].filter((text) => {
		try {
			readTheme(text);
			return true;
		} catch {
			return false;
		}
	});
	assert.deepEqual(accepted, [], "nobody wrote a theme, and the site got one");
});

test("nothing silences the compiler", () => assertNoEscapes(import.meta.dirname, { why: "a theme file can hold anything" }));
