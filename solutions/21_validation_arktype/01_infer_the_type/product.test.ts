import assert from "node:assert/strict";
import { test } from "node:test";
import { type Product, parseProduct } from "./product.ts";

test("a valid product is parsed", () => {
	assert.deepEqual(parseProduct({ sku: "MUG-1", name: "Mug", priceCents: 1250 }), { sku: "MUG-1", name: "Mug", priceCents: 1250 });
});

test("an invalid product is refused", () => {
	assert.equal(parseProduct({ sku: "MUG-1", name: "", priceCents: 12.5 }), undefined);
});

test("the Product type has every field the schema has", () => {
	const p: Product = { sku: "TEE-3", name: "Tee", priceCents: 2000, tags: ["clothing"] };
	assert.deepEqual(parseProduct(p), p);
});
