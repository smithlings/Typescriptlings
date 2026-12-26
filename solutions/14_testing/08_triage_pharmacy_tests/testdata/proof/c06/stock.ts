interface Wholesaler {
	delivery(id: string): Promise<{ medicine: string; pieces: number }>;
}

export async function stockAfter(pieces: number, id: string, wholesaler: Wholesaler): Promise<number> {
	const delivery = await wholesaler.delivery(id);
	return pieces + delivery.pieces;
}
