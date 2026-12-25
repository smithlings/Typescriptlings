import assert from "node:assert/strict";
import { test } from "node:test";
import { colour } from "../c01/kit.ts";
import "./code.ts";
import { receive, use } from "./stock.ts";

const name = "a delivery is on the shelf afterwards";

test("it is green, and red as soon as one of the six is wrong", async () => {
	assert.equal(await colour(name), "green");
	const right = receive;
	const mistakes = [{ medicine: "" }, { pieces: 40 }, { cents: 124_00 }, { batches: ["L77"] }, { until: "2027-11-30" }, { deliveries: 3 }];
	for (const mistake of mistakes) {
		use((shelf, delivery) => ({ ...right(shelf, delivery), ...mistake }));
		assert.equal(await colour(name), "red", JSON.stringify(mistake));
	}
});
