import assert from "node:assert/strict";
import { test } from "node:test";
import { readLine } from "./line.ts";

const fromForm = (body: string) => readLine(Object.fromEntries(new URLSearchParams(body)));
const fromJson = (body: string) => readLine(JSON.parse(body));

function assertRefused(quantities: readonly unknown[]): void {
	const through = quantities.flatMap((quantity) => {
		const line = readLine({ sku: "FERN-1", quantity });
		return line === undefined ? [] : [`  ${JSON.stringify(quantity)} became an order for ${line.quantity}`];
	});
	assert.ok(through.length === 0, `these are not quantities, and they were accepted:\n${through.join("\n")}`);
}

test("a quantity that is neither a number nor text is refused", () => {
	assertRefused([true, false, null, undefined, [5], ["12"], [], {}]);
});

test("text that is not made of digits only is refused", () => {
	assertRefused(["", " ", " 7 ", "7 ", "7\n", "0x10", "1e2", "+5", "1.0", "12 pots", "twelve"]);
});

test("a number that is not a whole number from 1 to 500 is refused, as text too", () => {
	assertRefused([0, 501, -3, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "0", "501", "-3", "1.5", "9".repeat(400)]);
});

test("the form and the app can both order", () => {
	assert.deepEqual(fromForm("sku=FERN-1&quantity=20"), { sku: "FERN-1", quantity: 20 });
	assert.deepEqual(fromJson('{"sku":"FERN-1","quantity":20}'), { sku: "FERN-1", quantity: 20 });
});

test("1 and 500 can be ordered, by form and by app", () => {
	for (const n of [1, 500]) {
		assert.equal(fromForm(`sku=IVY-3&quantity=${n}`)?.quantity, n, `quantity=${n} in the form`);
		assert.equal(fromJson(`{"sku":"IVY-3","quantity":${n}}`)?.quantity, n, `"quantity":${n} in the JSON`);
	}
});

test("zeros in front of a quantity do no harm", () => {
	assert.equal(fromForm("sku=FERN-1&quantity=020")?.quantity, 20);
	assert.equal(fromForm("sku=FERN-1&quantity=0500")?.quantity, 500);
	assert.equal(fromForm("sku=FERN-1&quantity=0000000020")?.quantity, 20);
});

test("a line without a quantity or without a product is refused", () => {
	assert.equal(fromForm("sku=FERN-1"), undefined);
	assert.equal(fromForm("sku=&quantity=2"), undefined);
	assert.equal(fromJson("null"), undefined);
});
