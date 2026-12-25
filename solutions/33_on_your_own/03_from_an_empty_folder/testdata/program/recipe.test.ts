import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAmount, parseIngredient, parseRecipe } from "./recipe.ts";

test("an ingredient has an amount in g, in ml or in pieces, or none", () => {
	assert.deepEqual(parseIngredient("0.5 kg flour"), { what: "g flour", hundredths: 50_000 });
	assert.deepEqual(parseIngredient("12.5 eggs"), { what: "eggs", hundredths: 1250 });
	assert.deepEqual(parseIngredient("salt"), { what: "salt", hundredths: undefined });
	for (const line of ["1/2 lemon", "3", "3 g", "3 g  tea", "3  g tea", "0 g tea", "10001 g tea", "-1 eggs"])
		assert.equal(parseIngredient(line), undefined, line);
});

test("an amount is rounded to two digits and never to 0", () => {
	assert.deepEqual([30.000000000000004, 1500, 33.3, 0.01].map(formatAmount), ["0.3", "15", "0.33", "0.01"]);
});

test("a line that cannot be read is named", () => {
	assert.throws(() => parseRecipe("tea", "Tea\nserves 2\n\n1/2 lemon\n"), { message: /^tea\.txt, line 4: / });
});
