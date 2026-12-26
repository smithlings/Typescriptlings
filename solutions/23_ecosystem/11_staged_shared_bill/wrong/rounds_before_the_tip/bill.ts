// Wrong: makes whole cents of the dishes first and then whole cents of the tip, so two roundings add up
// Caught by: stage 3: whatever the tip and the voucher, the bill is paid exactly, and nobody is a whole cent off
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
		const eaters = item.for ?? bill.people;
		for (const name of eaters) exact.set(name, (exact.get(name) ?? 0) + item.cents / eaters.length);
	}
	const eaten = bill.items.reduce((sum, item) => sum + item.cents, 0);
	const { tipCents = 0, voucherCents = 0 } = bill;
	const left = eaten - voucherCents;
	const dishes = wholeCents(new Map([...exact].map(([name, cents]) => [name, eaten === 0 ? 0 : (cents / eaten) * left])), left);
	const tip = wholeCents(new Map(bill.people.map((name) => [name, tipCents / bill.people.length])), tipCents);
	return new Map([...dishes].map(([name, cents]) => [name, cents + (tip.get(name) ?? 0)]));
}
