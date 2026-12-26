// Wrong: the payment is spread after the new id, so an old id wins
// Caught by: an old id does not win over the new one
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };
export type New<T> = T extends unknown ? Omit<T, "id"> : never;
export const create = (payment: New<Payment>, id: string): Payment => ({ id, ...payment });
export const batchOf = (payments: readonly Payment[]): Batch<Payment> => ({ items: [...payments], cents: payments.reduce((sum, p) => sum + p.cents, 0) });
export interface Batch<T extends { id: string }> { items: T[]; cents: number }
