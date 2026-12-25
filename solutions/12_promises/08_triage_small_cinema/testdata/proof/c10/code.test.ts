import assert from "node:assert/strict";
import { test } from "node:test";
import { bestPlan } from "./code.ts";

test("no ticket is sold until every plan has been rated", async () => {
	const log: string[] = [];
	setImmediate(() => log.push("ticket sold"));
	const plans = Array.from({ length: 200_000 }, (_, i) => ({ films: [`m${i}`] }));
	let rated = 0;
	const best = await bestPlan(plans, () => ++rated);
	log.push(`${rated} plans rated`);
	assert.equal(best, plans.at(-1));
	await new Promise(setImmediate);
	assert.deepEqual(log, ["200000 plans rated", "ticket sold"]);
});
