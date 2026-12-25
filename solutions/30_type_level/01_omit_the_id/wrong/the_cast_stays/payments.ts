// Wrong: Omit keeps only the fields that all shapes share, and the cast hides it
// Caught by: a new payment needs the fields of its own shape
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };

export type New<T> = Omit<T, "id">;

export type Batch<T> = [T] extends [{ id: string }] ? { items: T[]; cents: number } : never;

export function create(payment: New<Payment>, id: string): Payment {
	return { ...payment, id } as Payment;
}

export function batchOf(payments: readonly Payment[]): Batch<Payment> {
	return { items: [...payments], cents: payments.reduce((sum, payment) => sum + payment.cents, 0) };
}
