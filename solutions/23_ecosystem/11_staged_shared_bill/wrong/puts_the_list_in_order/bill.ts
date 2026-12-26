// Wrong: sorts the list of an item in its place, and the bill of the caller has another order now
// Caught by: stage 2: the lists in the bill stay as they are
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

/** Rounds down, and gives the cents that are left over to those who lost the most by it. */
function wholeCents(exact: ReadonlyMap<string, number>, total: number): Map<string, number> {
	const parts = new Map([...exact].map(([name, cents]) => [name, Math.floor(cents)]));
	const lost = (name: string): number => (exact.get(name) ?? 0) - (parts.get(name) ?? 0);
	const left = total - [...parts.values()].reduce((sum, cents) => sum + cents, 0);
	const next = [...exact.keys()].toSorted((a, b) => lost(b) - lost(a)).slice(0, left);
	for (const name of next) parts.set(name, (parts.get(name) ?? 0) + 1);
	return parts;
}

export function shareBill(bill: Bill): Map<string, number> {
	const exact = new Map(bill.people.map((name) => [name, 0]));
	for (const item of bill.items) {
		const eaters = (item.for as string[] | undefined)?.sort() ?? bill.people;
		for (const name of eaters) exact.set(name, (exact.get(name) ?? 0) + item.cents / eaters.length);
	}
	const eaten = bill.items.reduce((sum, item) => sum + item.cents, 0);
	const { tipCents = 0, voucherCents = 0 } = bill;
	const tip = tipCents / bill.people.length;
	// The voucher comes first: it pays for dishes, and not for a part of the tip.
	for (const [name, cents] of exact) exact.set(name, (eaten === 0 ? 0 : (cents / eaten) * (eaten - voucherCents)) + tip);
	return wholeCents(exact, eaten - voucherCents + tipCents);
}
