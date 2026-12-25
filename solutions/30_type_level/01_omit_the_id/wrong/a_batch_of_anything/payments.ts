// Wrong: a batch also takes things without an id
// Caught by: a batch holds different shapes, and only things with an id
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };

export type New<T> = T extends unknown ? Omit<T, "id"> : never;

export type Batch<T> = { items: T[]; cents: number };

export function create(payment: New<Payment>, id: string): Payment {
	return { ...payment, id };
}

export function batchOf(payments: readonly Payment[]): Batch<Payment> {
	return { items: [...payments], cents: payments.reduce((sum, payment) => sum + payment.cents, 0) };
}
