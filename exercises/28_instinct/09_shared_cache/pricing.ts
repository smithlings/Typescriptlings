// I AM NOT DONE

// A cache hands the same value to every caller. That is the point of it,
// and it is also a channel: if one caller changes what it got, every later
// caller sees the change. The plan cache, the pricing page and the billing
// default each pass their own tests, because each test builds a fresh
// list. page.test.ts joins them the way the app does, through one cache.
//
//	const a = cache.get();
//	const b = cache.get(); // a === b
//
// Done when: rendering the pricing page for the `catalog` through
// `createPlanCache` does not change what `defaultPlan` returns, and
// `renderPricing` still lists plans cheapest first. `Plan` keeps its fields.
import type { Plan } from "./cache.ts";

/** The pricing page: one line per plan, cheapest first. */
export function renderPricing(plans: Plan[]): string {
	return plans
		.sort((a, b) => a.cents - b.cents)
		.map((p) => `${p.name}: $${p.cents / 100}/mo`)
		.join("\n");
}
