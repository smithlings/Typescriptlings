// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// Friends go out for dinner, and an app says what each of them has to pay. In the first
// version they share the whole bill equally. 10.00 euros for three do not come out even, and
// the restaurant wants its 10.00 all the same.
//
// Besides examples, the tests try hundreds of bills that fast-check makes up. When one
// of them fails, look for "Counterexample": it is the smallest bill that it has found.
//
// Done when: `shareBill` passes the tests of every stage. It gives a map with the
// whole cents that each person pays.
// - Everybody at the table is in the map, also a person who pays nothing.
// - All parts together are exactly the bill.
// - It does not matter who pays a cent that is left over, but nobody pays a whole cent, or more, above
//   or below the exact part. So for 10.00, one of the three pays 3.34.
// - The `Bill` that was handed in stays as it is.
export interface Item {
	name: string;
	/** The price of all of it together, in whole cents, 0 or more. */
	cents: number;
}

export interface Bill {
	/** At least one person, and every name is there once. */
	people: readonly string[];
	items: readonly Item[];
}

export function shareBill(bill: Bill): Map<string, number> {
	const total = bill.items.reduce((sum, item) => sum + item.cents, 0);
	const part = Math.floor(total / bill.people.length);
	const left = total - part * bill.people.length;
	return new Map(bill.people.map((name, i) => [name, i < left ? part + 1 : part]));
}
