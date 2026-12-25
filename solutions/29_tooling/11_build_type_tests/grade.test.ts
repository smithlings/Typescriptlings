import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { assertCallers, assertNoEscapes, assertTypesCatchMutants } from "../../../runner/types.ts";

const dir = import.meta.dirname;

test("your type tests notice every wrong type", () => assertTypesCatchMutants(dir, "recipes.types.ts", "recipes.ts"));

test("your type tests let a version pass that breaks no app", async () => {
	const tests = await readFile(join(dir, "recipes.types.ts"), "utf8");
	await assertCallers(join(dir, "next"), [
		{ accepts: tests, why: "This is next/recipes.ts, where findRecipe also takes a pattern and a recipe can have a source." },
	]);
});

test("the type tests do not silence the compiler themselves", () =>
	assertNoEscapes(dir, {
		files: ["recipes.types.ts", "recipes.ts"],
		expectErrors: true,
		why: "a test that switches the checks off checks nothing",
	}));
