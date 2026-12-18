import type { Plan } from "./cache.ts";

/** New customers start on the first plan in the catalog, the one sales recommends. */
export function defaultPlan(plans: readonly Plan[]): Plan {
	const first = plans[0];
	if (first === undefined) throw new Error("the catalog has no plans");
	return first;
}
