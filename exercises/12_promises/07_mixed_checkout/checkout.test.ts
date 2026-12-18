import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { type Catalog, priceCart } from "./checkout.ts";

const prices = new Map([
	["MUG-1", 1250],
	["TEE-3", 2000],
]);

test("both lookups are in flight at once", async () => {
	const started: string[] = [];
	const p = Promise.withResolvers<Map<string, number>>();
	const s = Promise.withResolvers<Map<string, number>>();
	const catalog: Catalog = {
		prices: () => {
			started.push("prices");
			return p.promise;
		},
		stock: () => {
			started.push("stock");
			return s.promise;
		},
	};
	const result = priceCart(catalog, new Map([["MUG-1", 2]]));
	await setImmediate();
	assert.deepEqual(started, ["prices", "stock"], "the stock lookup did not start until prices had answered");
	p.resolve(prices);
	s.resolve(new Map([["MUG-1", 5]]));
	assert.deepEqual(await result, { ok: true, totalCents: 2500 });
});

test("items short on stock are refused by name", async () => {
	const catalog: Catalog = {
		prices: async () => prices,
		stock: async () =>
			new Map([
				["MUG-1", 1],
				["TEE-3", 9],
			]),
	};
	assert.deepEqual(
		await priceCart(
			catalog,
			new Map([
				["MUG-1", 2],
				["TEE-3", 1],
			]),
		),
		{ ok: false, outOfStock: ["MUG-1"] },
	);
});

test("a failed lookup fails the checkout with context and its cause", async () => {
	const down = new Error("inventory service timeout");
	const catalog: Catalog = {
		prices: async () => prices,
		stock: async () => {
			throw down;
		},
	};
	await assert.rejects(
		priceCart(catalog, new Map([["MUG-1", 1]])),
		(err: unknown) => Error.isError(err) && err.message === "price cart" && err.cause === down,
	);
});
