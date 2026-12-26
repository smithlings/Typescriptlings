// Sound: counts in fractions with a common denominator, so no number is ever rounded before the last step
export interface Item {
	name: string;
	/** The price of all of it together, in whole cents, 0 or more. */
	cents: number;
	/** Who had it. Without a list, everybody had it. */
	for?: readonly string[];
}

export interface Bill {
	/** At least one person, and every name is there once. */
	people: readonly string[];
	items: readonly Item[];
	/** For the waiter. Everybody gives the same. */
	tipCents?: number;
	/** Pays for dishes only, and is never worth more than they are. */
	voucherCents?: number;
}

const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? a : gcd(b, a % b));

export function shareBill(bill: Bill): Map<string, number> {
	const eaters = (item: Item): readonly string[] => item.for ?? bill.people;
	const unit = bill.items.map((item) => BigInt(eaters(item).length)).reduce((a, b) => (a * b) / gcd(a, b), 1n);
	const had = new Map(bill.people.map((name) => [name, 0n]));
	for (const item of bill.items) {
		for (const name of eaters(item)) had.set(name, (had.get(name) ?? 0n) + (BigInt(item.cents) * unit) / BigInt(eaters(item).length));
	}
	const eaten = BigInt(bill.items.reduce((sum, item) => sum + item.cents, 0));
	const dishes = eaten - BigInt(bill.voucherCents ?? 0);
	const tip = BigInt(bill.tipCents ?? 0);
	const table = BigInt(bill.people.length);
	const below = (eaten || 1n) * unit * table;
	const parts = [...had].map(([name, units]) => {
		const above = units * dishes * table + tip * (eaten || 1n) * unit;
		return { name, cents: above / below, rest: above % below };
	});
	const left = dishes + tip - parts.reduce((sum, part) => sum + part.cents, 0n);
	const next = new Set(parts.toSorted((a, b) => (a.rest < b.rest ? 1 : a.rest > b.rest ? -1 : 0)).slice(0, Number(left)));
	return new Map(parts.map((part) => [part.name, Number(part.cents) + (next.has(part) ? 1 : 0)]));
}
