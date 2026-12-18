// I AM NOT DONE

// An in-memory repository for any entity with an id. One class serves users,
// orders and invoices, and each instance knows its entity type.
//
//	const orders = new Repository<Order>();
//	orders.save({ id: "o1", status: "paid", totalCents: 500 });
//
// where() takes its field as any string and its value as unknown, so a
// misspelt field or an impossible value compiles and quietly matches
// nothing. Uses ideas from this chapter and from 05_arrays.
//
// Done when: a `Repository` stores rows by id, all() returns a list the
// caller may change freely, where() returns the rows whose field equals the
// value, a wrong field or a value of the wrong type for that field does not
// compile, and only rows with a string id can be stored.
export class Repository<T extends { readonly id: string } = { id: string }> {
	readonly #rows = new Map<string, T>();

	save(row: T): void {
		this.#rows.set(row.id, row);
	}

	all(): T[] {
		return [...this.#rows.values()];
	}

	where(field: string, value: unknown): T[] {
		return this.all().filter((row) => (row as Record<string, unknown>)[field] === value);
	}
}
