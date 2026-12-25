// Wrong: gives the cents that are left over to the first people, also to one whose part came out even
// Caught by: stage 2: a person who had nothing is in the map and pays nothing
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

export function shareBill(bill: Bill): Map<string, number> {
	const exact = new Map(bill.people.map((name) => [name, 0]));
	for (const item of bill.items) {
		const eaters = item.for ?? bill.people;
		for (const name of eaters) exact.set(name, (exact.get(name) ?? 0) + item.cents / eaters.length);
	}
	const eaten = bill.items.reduce((sum, item) => sum + item.cents, 0);
	const { tipCents = 0, voucherCents = 0 } = bill;
	const tip = tipCents / bill.people.length;
	for (const [name, cents] of exact) exact.set(name, (eaten === 0 ? 0 : (cents / eaten) * (eaten - voucherCents)) + tip);
	const total = eaten - voucherCents + tipCents;
	const parts = [...exact].map(([name, cents]): [string, number] => [name, Math.floor(cents)]);
	const left = total - parts.reduce((sum, [, cents]) => sum + cents, 0);
	return new Map(parts.map(([name, cents], i) => [name, i < left ? cents + 1 : cents]));
}
