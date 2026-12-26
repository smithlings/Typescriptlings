interface Delivery {
	parcel: string;
	signature: { name: string } | null;
}

function receipt({ parcel, signature }: Delivery): string {
	return `${parcel}, signed by ${signature?.name ?? "a neighbour"}`;
}

export { receipt };
