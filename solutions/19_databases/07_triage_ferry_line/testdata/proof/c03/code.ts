import type { DatabaseSync } from "node:sqlite";

interface Payment {
	id: string;
	booking: number;
	cents: number;
}

function record(db: DatabaseSync, payment: Payment): void {
	db.prepare("INSERT OR IGNORE INTO payments (message_id, booking, cents) VALUES (?, ?, ?)").run(
		payment.id,
		payment.booking,
		payment.cents,
	);
}

export { record };
