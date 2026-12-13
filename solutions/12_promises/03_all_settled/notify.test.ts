import assert from "node:assert/strict";
import { test } from "node:test";
import { broadcast } from "./notify.ts";

test("one failing channel does not stop the others", async () => {
	const delivered: string[] = [];
	const report = await broadcast(
		{
			email: async (m) => void delivered.push(`email:${m}`),
			sms: async () => {
				throw new Error("sms gateway down");
			},
			push: async (m) => void delivered.push(`push:${m}`),
		},
		"deploy finished",
	);
	assert.deepEqual(report, { sent: ["email", "push"], failed: ["sms"] });
	assert.deepEqual(delivered, ["email:deploy finished", "push:deploy finished"]);
});
