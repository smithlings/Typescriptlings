import assert from "node:assert/strict";
import { test } from "node:test";
import { mayBorrow } from "./code.ts";

test("an exact payment is refused", () => {
	const fees = [
		{ title: "Momo", euros: 0.1 },
		{ title: "Heidi", euros: 0.2 },
	];
	assert.equal(mayBorrow(fees, 0.3), false);
	assert.equal(mayBorrow([{ title: "Momo", euros: 0.5 }, { title: "Heidi", euros: 0.5 }], 1), true);
});
