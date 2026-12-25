interface Item {
	place: string;
	pieces: number;
}

function route(items: readonly Item[]): string[] {
	return items.map((item) => `${item.place} x${item.pieces}`).toSorted();
}

export { route };
