import assert from "node:assert/strict";
import { mock } from "node:test";
import { test } from "node:test";
import { sendNext } from "./code.ts";

test("the order for the child is lost, the other one stays", async () => {
	const queue = [{ table: 4, dish: "soup" }];
	const sent: string[] = [];
	const log = mock.method(console, "log", () => {});
	await sendNext(queue, async (order) => {
		sent.push(order.dish);
		queue.unshift({ table: 9, dish: "noodles" });
	});
	assert.equal(log.mock.calls[0]?.arguments[0], "table 9: noodles is in the kitchen");
	log.mock.restore();
	assert.deepEqual(sent, ["soup"]);
	assert.deepEqual(queue, [{ table: 4, dish: "soup" }]);
});
