// Wrong: copies before removing, but removes the last order when the id is unknown
// Caught by: one order is left out
export interface Order {
	id: string;
	placedAt: number;
}

export function newestFirst(orders: readonly Order[], limit: number): Order[] {
	return orders.toSorted((a, b) => b.placedAt - a.placedAt).slice(0, limit);
}

export function without(orders: readonly Order[], id: string): Order[] {
	return orders.toSpliced(
		orders.findIndex((o) => o.id === id),
		1,
	);
}

export function idsBackwards(orders: readonly Order[]): string[] {
	return orders.map((o) => o.id).reverse();
}
