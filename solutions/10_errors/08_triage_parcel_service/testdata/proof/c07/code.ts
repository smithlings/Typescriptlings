class TooHeavy extends Error {}

function load(parcels: readonly string[], add: (parcel: string) => void): string[] {
	const behind: string[] = [];
	for (const parcel of parcels) {
		try {
			add(parcel);
		} catch (err) {
			if (err instanceof TooHeavy) behind.push(parcel);
		}
	}
	return behind;
}

export { load, TooHeavy };
