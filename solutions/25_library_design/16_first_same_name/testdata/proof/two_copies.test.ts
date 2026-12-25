import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../../../runner/types.ts";

/** What each copy of the package runs when it is loaded: the same text, and a class of its own. */
function load() {
	return class Money {
		readonly #cents: number;
		constructor(cents: number) {
			this.#cents = cents;
		}
		plus(other: Money): Money {
			return new Money(this.#cents + other.#cents);
		}
	};
}

test("a class with the same text cannot read the private field of the other", () => {
	const [Hers, Ours] = [load(), load()];
	const cast = new Hers(500) as never;
	assert.throws(() => new Ours(100).plus(cast), {
		name: "TypeError",
		message: "Cannot read private member #cents from an object whose class did not declare it",
	});
	assert.doesNotThrow(() => new Ours(100).plus(new Ours(500)));
});

const copy = (name: string, field: string) => `function ${name}() {
	return class Money { ${field}: number; constructor(cents: number) { this.${field} = cents; } read() { return this.${field}; } };
}
`;
const use = `const A = one(); const B = two();
export function add(amount: InstanceType<typeof B>) { return amount.read(); }
add(new A(5));`;

test("the compiler refuses it with the same name on both sides, and only because of the private field", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: copy("one", "#cents") + copy("two", "#cents") + use, at: "add(new A(5))", says: ["Money", "#cents"] },
		{ accepts: copy("one", "cents") + copy("two", "cents") + use },
	]));
