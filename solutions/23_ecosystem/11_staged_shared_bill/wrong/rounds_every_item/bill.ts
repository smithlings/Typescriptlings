// Wrong: shares each dish in whole cents, so the same person pays the extra cent twelve times
// Caught by: stage 2: twelve small things cost nobody twelve cents more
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
	const parts = new Map(bill.people.map((name) => [name, 0]));
	const table = bill.people.length;
	const all = bill.items.filter((item) => item.for === undefined).reduce((sum, item) => sum + item.cents, 0);
	const items = [...bill.items.filter((item) => item.for !== undefined), { name: "for all", cents: all, for: bill.people }];
	for (const item of items) {
		const eaters = item.for ?? [];
		for (const [name, cents] of wholeCents(new Map(eaters.map((name) => [name, item.cents / eaters.length])), item.cents)) {
			parts.set(name, (parts.get(name) ?? 0) + cents);
		}
	}
	const eaten = [...parts.values()].reduce((sum, cents) => sum + cents, 0);
	const { tipCents = 0, voucherCents = 0 } = bill;
	const dishes = eaten - voucherCents;
	const exact = [...parts].map(([name, cents]): [string, number] => [name, (eaten === 0 ? 0 : (cents / eaten) * dishes) + tipCents / table]);
	return wholeCents(new Map(exact), dishes + tipCents);
}
