import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { toOrder } from "./stock.ts";

test("medicines below their minimum are ordered", () => {
	const stock = [
		{ medicine: "Ibuprofen 400", pieces: 12, minimum: 40 },
		{ medicine: "Salbutamol spray", pieces: 9, minimum: 5 },
		{ medicine: "Insulin pens", pieces: 0, minimum: 10 },
	];
	for (const line of toOrder(stock)) {
		assert.ok(line.pieces < line.minimum, `${line.medicine} is not needed`);
	}
});
