// Wrong: an id that is already in the object wins over the new one
// Caught by: an old id does not win over the new one
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };

/** Goes through the shapes one by one, because T stands alone before `extends`. */
export type New<T> = T extends unknown ? Omit<T, "id"> : never;

/** T is the whole union here, so one list can hold all shapes. */
export type Batch<T extends { id: string }> = { items: T[]; cents: number };

export function create(payment: New<Payment>, id: string): Payment {
	return { id, ...payment };
}

export function batchOf(payments: readonly Payment[]): Batch<Payment> {
	return { items: [...payments], cents: payments.reduce((sum, payment) => sum + payment.cents, 0) };
}
