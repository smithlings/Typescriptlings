// Wrong: the items keep only what all shapes have, so nobody can read the card number
// Caught by: a batch holds different shapes, and only things with an id
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };

/** Goes through the shapes one by one, because T stands alone before `extends`. */
export type New<T> = T extends unknown ? Omit<T, "id"> : never;

/** T is the whole union here, so one list can hold all shapes. */
export type Batch<T extends { id: string }> = { items: Pick<T, "id">[]; cents: number };

export function create(payment: New<Payment>, id: string): Payment {
	return { ...payment, id };
}

export function batchOf(payments: readonly Payment[]): Batch<Payment> {
	return { items: [...payments], cents: payments.reduce((sum, payment) => sum + payment.cents, 0) };
}
