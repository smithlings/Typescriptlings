import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { receive } from "./stock.ts";

test("a delivery is on the shelf afterwards", () => {
	const shelf = { medicine: "Ibuprofen 400", pieces: 12, cents: 36_00, batches: ["K12"], until: "2027-02-28", deliveries: 3 };
	const after = receive(shelf, { pieces: 40, cents: 124_00, batch: "L77", until: "2027-11-30" });
	assert.equal(after.medicine, "Ibuprofen 400");
	assert.equal(after.pieces, 52);
	assert.equal(after.cents, 160_00);
	assert.deepEqual(after.batches, ["K12", "L77"]);
	assert.equal(after.until, "2027-02-28", "the pack that runs out first counts");
	assert.equal(after.deliveries, 4);
});
