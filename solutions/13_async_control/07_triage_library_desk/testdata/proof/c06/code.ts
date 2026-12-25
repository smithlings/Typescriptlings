interface Holds {
	find(bookId: string): Promise<string | undefined>;
	add(bookId: string, memberId: string): Promise<void>;
}

async function hold(holds: Holds, bookId: string, memberId: string): Promise<boolean> {
	const holder = await holds.find(bookId);
	if (holder !== undefined) return false;
	await holds.add(bookId, memberId);
	return true;
}

export { hold };
