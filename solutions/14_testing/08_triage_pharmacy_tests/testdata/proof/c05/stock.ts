interface Shelf {
	medicine: string;
	pieces: number;
	cents: number;
	batches: string[];
	until: string;
	deliveries: number;
}
interface Delivery {
	pieces: number;
	cents: number;
	batch: string;
	until: string;
}

export let receive = (shelf: Shelf, delivery: Delivery): Shelf => ({
	medicine: shelf.medicine,
	pieces: shelf.pieces + delivery.pieces,
	cents: shelf.cents + delivery.cents,
	batches: [...shelf.batches, delivery.batch],
	until: shelf.until < delivery.until ? shelf.until : delivery.until,
	deliveries: shelf.deliveries + 1,
});

export function use(other: typeof receive): void {
	receive = other;
}
