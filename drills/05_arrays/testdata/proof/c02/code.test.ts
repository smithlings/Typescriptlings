import assert from "node:assert/strict";
import { test } from "node:test";
import { confirm } from "./code.ts";

test("the voucher is gone when the message is built", () => {
	const recalculate = (basket: Parameters<typeof confirm>[0]): number => {
		const sum = basket.prices.reduce((a, b) => a + b, 0);
		if (basket.voucher !== null && sum < basket.voucher.minimumCents) basket.voucher = null;
		return sum;
	};
	const voucher = { code: "MAY", minimumCents: 2000 };
	assert.equal(confirm({ prices: [2500], voucher }, recalculate), "Voucher MAY used, new total 2500 cents");
	assert.throws(() => confirm({ prices: [1500], voucher }, recalculate), TypeError);
});
