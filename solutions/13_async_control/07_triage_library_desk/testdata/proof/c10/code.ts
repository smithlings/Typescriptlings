interface Desk {
	loans: { add(bookId: string, memberId: string): Promise<void> };
	stats: { count(bookId: string): Promise<void> };
}

async function lend({ loans, stats }: Desk, bookId: string, memberId: string): Promise<void> {
	await loans.add(bookId, memberId);
	stats.count(bookId).catch((err: unknown) => console.error("statistics:", err));
}

export { lend };
