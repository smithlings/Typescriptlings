import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { stockAfter } from "./stock.ts";

interface Delivery {
	medicine: string;
	pieces: number;
}

const wholesaler = {
	delivery: async (_id: string): Promise<Delivery> => ({ medicine: "Ibuprofen 400", pieces: 40 }),
};

test("a delivery is added to the shelf", async () => {
	assert.equal(await stockAfter(12, "d-901", wholesaler), 52);
});
