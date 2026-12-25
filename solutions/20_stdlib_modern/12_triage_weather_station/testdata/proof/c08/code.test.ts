import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";

const program = `import { degrees } from ${JSON.stringify(new URL("./code.ts", import.meta.url).href)}; console.log(degrees(4.5));`;

function on(locale: string, language?: string): string {
	const env: NodeJS.ProcessEnv = { ...process.env, LC_ALL: locale, LANG: locale };
	delete env.REPORT_LANGUAGE;
	if (language !== undefined) env.REPORT_LANGUAGE = language;
	return execFileSync(process.execPath, ["--input-type=module", "-e", program], { env, encoding: "utf8" }).trim();
}

test("with REPORT_LANGUAGE the comma is there, also on an English server", () => {
	assert.equal(on("en_US.UTF-8", "de-DE"), "4,5 °C");
});

const windows = process.platform === "win32" && "Windows does not take its language from LANG";
test("without it the language of the machine decides, and nothing complains", { skip: windows }, () => {
	assert.equal(on("en_US.UTF-8"), "4.5 °C");
	assert.equal(on("C"), "4.5 °C");
	assert.equal(on("de_DE.UTF-8"), "4,5 °C");
});
