// Wrong: copies the array after it has been sorted
// Caught by: newestFirst leaves the caller's array as it was
export interface Order {
	id: string;
	placedAt: number;
}

export function newestFirst(orders: Order[], limit: number): Order[] {
	return [...orders.sort((a, b) => b.placedAt - a.placedAt)].slice(0, limit);
}

export function without(orders: readonly Order[], id: string): Order[] {
	return orders.filter((o) => o.id !== id);
}

export function idsBackwards(orders: readonly Order[]): string[] {
	return orders.map((o) => o.id).reverse();
}
