// Wrong: a batch of guests, who do have an id, does not compile
// Caught by: a batch holds different shapes, and only things with an id
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };
export type New<T> = T extends unknown ? Omit<T, "id"> : never;
export const create = (payment: New<Payment>, id: string): Payment => ({ ...payment, id });
export const batchOf = (payments: readonly Payment[]): Batch<Payment> => ({ items: [...payments], cents: payments.reduce((sum, p) => sum + p.cents, 0) });
/** A Batch of guests, who do have an id, does not compile. */
export interface Batch<T extends Payment> { items: T[]; cents: number }
