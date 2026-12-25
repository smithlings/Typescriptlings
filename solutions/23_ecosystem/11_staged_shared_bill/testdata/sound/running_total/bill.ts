// Sound: rounds the running total and pays the difference to the one before, so the sum is right without a second round for the rest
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
	const eaters = (item: Item): readonly string[] => item.for ?? bill.people;
	const unit = bill.items.reduce((product, item) => product * BigInt(eaters(item).length), 1n);
	const eaten = BigInt(bill.items.reduce((sum, item) => sum + item.cents, 0));
	const dishes = eaten - BigInt(bill.voucherCents ?? 0);
	const tip = BigInt(bill.tipCents ?? 0);
	const table = BigInt(bill.people.length);
	/** The denominator of all that has to be paid for the dishes. It is never 0. */
	const below = (eaten || 1n) * unit;
	let units = 0n;
	let tips = 0n;
	let paid = 0n;
	const parts = new Map<string, number>();
	for (const name of bill.people) {
		for (const item of bill.items) if (eaters(item).includes(name)) units += (BigInt(item.cents) * unit) / BigInt(eaters(item).length);
		tips += tip;
		const upTo = (units * dishes * table + tips * below) / (below * table);
		parts.set(name, Number(upTo - paid));
		paid = upTo;
	}
	return parts;
}
