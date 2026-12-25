import assert from "node:assert/strict";
import { test } from "node:test";
import { readRoute } from "./code.ts";

test("good lines are used and bad ones are named", () => {
	const parse = (line: string) => {
		const [street = "", count] = line.split(";");
		const parcels = Number(count);
		if (!Number.isInteger(parcels)) throw new Error("the number of parcels is missing");
		return { street, parcels };
	};
	assert.deepEqual(readRoute("Main St;2\nHill Rd\nMill Ln;1", parse), {
		stops: [
			{ street: "Main St", parcels: 2 },
			{ street: "Mill Ln", parcels: 1 },
		],
		errors: ["line 2: the number of parcels is missing"],
	});
});
