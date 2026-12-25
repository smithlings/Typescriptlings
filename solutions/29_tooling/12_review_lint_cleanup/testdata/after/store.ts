export interface Booking {
	id: string;
	guest: string;
	/** The number of the pitch. null: any pitch will do. Bookings from before 2024 do not have this field. */
	pitch?: string | null;
}

export interface Store {
	find(id: string): Promise<Booking | undefined>;
	/** Rejects when the pitch is taken. */
	save(booking: Booking): Promise<void>;
}
