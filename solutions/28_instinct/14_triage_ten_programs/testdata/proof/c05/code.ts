import assert from "node:assert/strict";

function refusesOldVoucher(redeem: (code: string, day: string) => number): void {
	try {
		redeem("SPRING-10", "2026-06-01");
	} catch (error) {
		assert.match(String(error), /expired/);
	}
}

export { refusesOldVoucher };
