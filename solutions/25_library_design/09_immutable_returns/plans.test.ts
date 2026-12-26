import assert from "node:assert/strict";
import { test } from "node:test";
import { PlanCatalog } from "./plans.ts";

function catalog(): PlanCatalog {
	return new PlanCatalog([
		{ id: "pro", name: "Pro", priceCents: 2900 },
		{ id: "basic", name: "Basic", priceCents: 900 },
	]);
}

test("plans can be listed and looked up", () => {
	const plans = catalog();
	assert.deepEqual(
		plans.list().map((plan) => plan.id),
		["pro", "basic"],
	);
	assert.equal(plans.get("basic")?.priceCents, 900);
});

test("the compiler refuses writes through what the catalog returns", () => {
	const plans = catalog();
	const list = plans.list();
	const pro = plans.get("pro");
	assert.throws(() => {
		// @ts-expect-error The list is the catalog's, not the caller's.
		list.sort((a, b) => a.priceCents - b.priceCents);
		if (pro) {
			// @ts-expect-error A plan's price is not the caller's to change.
			pro.priceCents = 0;
		}
		throw new Error("ran");
	});
});

test("a JavaScript caller writing to the returned list does not change the catalog", () => {
	const plans = catalog();
	const list: unknown = plans.list();
	Reflect.set(list as object, 0, { id: "free", name: "Free", priceCents: 0 });
	assert.equal(plans.list()[0]?.id, "pro", "a caller replaced the first plan of the catalog for everyone");
});

test("a JavaScript caller writing to a returned plan does not change the catalog", () => {
	const plans = catalog();
	const pro: unknown = plans.get("pro");
	Reflect.set(pro as object, "priceCents", 0);
	assert.equal(plans.get("pro")?.priceCents, 2900, "a caller set the Pro price to 0 for everyone");
});

test("the catalog keeps its own copy of the plans it was given", () => {
	const input = [{ id: "pro", name: "Pro", priceCents: 2900 }];
	const plans = new PlanCatalog(input);
	input[0]!.priceCents = 1;
	assert.equal(plans.get("pro")?.priceCents, 2900, "changing the constructor's input changed the catalog");
});
