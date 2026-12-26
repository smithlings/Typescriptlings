interface Bid {
	guest: string;
	euros: number;
}

function winner(bids: readonly Bid[]): string | undefined {
	let best: Bid | undefined;
	for (const bid of bids) {
		if (best === undefined || bid.euros > best.euros) best = bid;
	}
	return best?.guest;
}

export { winner };
