// Wrong: the three shapes are written a second time, so other types and later shapes are not covered
// Caught by: New works for a type that this file has never seen
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };

export type New<T> = T extends Payment
	?
			| { kind: "card"; cents: number; cardNumber: string }
			| { kind: "transfer"; cents: number; iban: string; note?: string }
			| { kind: "voucher"; cents: number; code: string }
	: never;

export type Batch<T> = [T] extends [{ id: string }] ? { items: T[]; cents: number } : never;

export function create(payment: New<Payment>, id: string): Payment {
	return { ...payment, id };
}

export function batchOf(payments: readonly Payment[]): Batch<Payment> {
	return { items: [...payments], cents: payments.reduce((sum, payment) => sum + payment.cents, 0) };
}
