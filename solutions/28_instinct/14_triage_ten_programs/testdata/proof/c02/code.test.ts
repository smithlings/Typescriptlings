import assert from "node:assert/strict";
import { test } from "node:test";
import { warn } from "./code.ts";

test("a change of shift in between does not change who gets the second message", async () => {
	for (const next of ["Bo", null]) {
		const house: { onDuty: string | null } = { onDuty: "Ada" };
		const sent: string[] = [];
		const measure = async (): Promise<number> => {
			house.onDuty = next;
			return -2;
		};
		await warn(house, measure, async (name, text) => {
			sent.push(`${name}: ${text}`);
		});
		assert.deepEqual(sent, ["Ada: Frost! Please come.", "Ada: It is -2 degrees now."]);
	}
});
