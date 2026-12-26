import assert from "node:assert/strict";
import { test } from "node:test";
import { type Sale, vatCents } from "./vat.ts";

const cases: [Sale, number][] = [
	[{ country: "DE", cents: 100_00, business: false }, 19_00],
	[{ country: "DE", cents: 100_00, business: false, reduced: true }, 7_00],
	[{ country: "DE", cents: 100_00, business: true }, 0],
	[{ country: "FR", cents: 50_00, business: false }, 10_00],
	[{ country: "FR", cents: 50_00, business: true }, 0],
	[{ country: "NL", cents: 10_00, business: false }, 2_10],
	[{ country: "NL", cents: 10_00, business: true }, 0],
	[{ country: "AT", cents: 9_99, business: false }, 2_00],
	[{ country: "AT", cents: 9_99, business: true }, 0],
	[{ country: "NO", cents: 20_00, business: false }, 0],
	[{ country: "NO", cents: 5000_00, business: false }, 1250_00],
	[{ country: "NO", cents: 2999_99, business: true }, 0],
	[{ country: "CH", cents: 500_00, business: false }, 0],
	[{ country: "CH", cents: 2000_00, business: false }, 162_00],
	[{ country: "CH", cents: 2000_00, business: true }, 0],
	[{ country: "PL", cents: 1_00, business: false }, 23],
	[{ country: "PL", cents: 1_00, business: true }, 0],
	[{ country: "SE", cents: 4_00, business: false }, 1_00],
	[{ country: "SE", cents: 4_00, business: true }, 0],
	[{ country: "GB", cents: 100_00, business: false }, 20_00],
	[{ country: "GB", cents: 100_00, business: true }, 20_00],
	[{ country: "GB", cents: 200_00, business: false }, 40_00],
	[{ country: "GB", cents: 200_00, business: true }, 0],
	[{ country: "US", cents: 100_00, business: false }, 0],
];

for (const [sale, want] of cases) {
	test(`${sale.country} ${sale.cents} cents${sale.business ? ", business" : ""}${sale.reduced === true ? ", reduced" : ""}`, () => {
		assert.equal(vatCents(sale), want);
	});
}
