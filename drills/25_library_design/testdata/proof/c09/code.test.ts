import assert from "node:assert/strict";
import { test } from "node:test";
import { CountryError, IbanError, parseIban } from "./code.ts";

test("handlers written for 4.6.0 still catch it", () => {
	const old = (text: string): string => {
		try {
			return parseIban(text);
		} catch (err) {
			if (err instanceof IbanError) return err.name;
			throw err;
		}
	};
	assert.equal(old("nonsense"), "IbanError");
	assert.equal(old("XX12 3456 7890 1234 5"), "IbanError");
	assert.equal(old("nl91 abna 0417 1643 00"), "NL91ABNA0417164300");
	assert.throws(() => parseIban("XX12 3456 7890 1234 5"), CountryError);
});
