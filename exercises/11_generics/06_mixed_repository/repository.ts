// I AM NOT DONE

// An in-memory repository for any entity with an id. One class serves users,
// orders and invoices, and each instance knows its entity type.
//
//	const orders = new Repository<Order>();
//	orders.where("status", "paid"); // Order[]
//
// TODO:
//  1. Constrain T to things with a string id (02).
//  2. Type where's field and value with keyof and T[K] (03), so a wrong
//     field or a wrong value type does not compile.
//  3. Return a copy from all(), never the internal map (05_arrays).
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
