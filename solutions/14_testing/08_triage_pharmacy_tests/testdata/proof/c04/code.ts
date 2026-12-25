import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { openDesk } from "./stock.ts";

interface Desk {
	reserve(pack: string, customer: string): Promise<void>;
	isReserved(pack: string): Promise<boolean>;
}

test("a pack that is kept for a customer is reserved", async () => {
	const desk: Desk = openDesk();
	await desk.reserve("p7", "Mrs Demir");
	assert.ok(desk.isReserved("p7"), "the pack is free for everybody");
});
