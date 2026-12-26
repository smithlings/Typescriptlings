import assert from "node:assert/strict";
import { test } from "node:test";
import { first, firstOr } from "./first.ts";

/** true when both types are the same, and otherwise a type that shows the two. any is the same as nothing but any. */
type Same<Got, Want> = (<T>() => T extends Got ? 1 : 2) extends <T>() => T extends Want ? 1 : 2 ? true : { got: Got; want: Want };

test("first returns the first element", () => {
	assert.equal(first(["deploy", "rollback"]), "deploy");
	assert.equal(first([]), undefined);
});

test("firstOr returns the first element, or the fallback when there is none", () => {
	assert.equal(firstOr([8080, 8443], 80), 8080);
	assert.equal(firstOr([0, 8443], 80), 0, "0 is an element like any other; the list is not empty");
	assert.equal(firstOr([null, 1], 80), null, "the list [null, 1] is not empty, and its first element is null");
	assert.equal(firstOr([undefined], 80), undefined, "the list [undefined] is not empty, and its first element is undefined");
	assert.equal(firstOr([], "none"), "none");
});

test("the result keeps the element's type", () => {
	const port = first([8080, 8443]);
	const portIsNumber: Same<typeof port, number | undefined> = true;
	const name = first(["deploy"] as readonly string[]);
	const nameIsString: Same<typeof name, string | undefined> = true;
	void [portIsNumber, nameIsString];
});

test("the result of firstOr is an element or the fallback, each with its own type", () => {
	const port = firstOr([8080, 8443], null);
	const isEither: Same<typeof port, number | null> = true;
	const known = firstOr([8080, 8443], 80 as number);
	const isNumber: Same<typeof known, number> = true;
	void [isEither, isNumber];
	assert.equal(firstOr([8080, 8443], "none"), 8080, "the fallback may have another type than the elements");
});
