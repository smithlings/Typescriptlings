export interface Parcel {
	id: string;
	town: string;
	grams: number;
}

export function latest(parcels: readonly Parcel[]): Parcel | undefined {
	return parcels.at(-1);
}

export function label(parcel: Parcel): string {
	return `${parcel.id}\n${parcel.town}\n${(parcel.grams / 1000).toFixed(1)} kg`;
}
