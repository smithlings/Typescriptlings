// I AM NOT DONE

// A ticket shop takes payments by card, by bank transfer and by voucher. The
// database gives each payment its id, so a new payment is a payment without one:
//
//	type New<T> = Omit<T, "id">;
//
// On Monday the app sent a card payment without a card number. The compiler had
// accepted it, and somebody had silenced the only place that complained.
//
// The second type here has the opposite problem. A batch goes to the bank in the
// evening and holds payments of every kind. `batchOf` does not compile: read the
// error, and look at what `Batch<Payment>` really is.
//
// Done when:
//  - `New` works for any type with an id. If that type is one of several shapes, a
//    new one needs every field of its own shape, except the id.
//  - a `Batch` can hold different shapes side by side, and any things with an id. After
//    a look at its `kind`, each item still has all fields of its own shape.
//  - `create` returns the payment with its new id, also when the object it gets has an
//    old one, and `batchOf` adds up the cents.
//  - the code has no `any`, no `as` and no `!`, and `Payment` stays as it is.
export type Payment =
	| { kind: "card"; id: string; cents: number; cardNumber: string }
	| { kind: "transfer"; id: string; cents: number; iban: string; note?: string }
	| { kind: "voucher"; id: string; cents: number; code: string };

export type New<T> = Omit<T, "id">;

/**
 * This is `? :` for types. If T fits what stands after `extends`, it is the list. Otherwise it is `never`,
 * and no value fits that.
 */
export type Batch<T> = T extends { id: string } ? { items: T[]; cents: number } : never;

export function create(payment: New<Payment>, id: string): Payment {
	return { ...payment, id } as Payment;
}

export function batchOf(payments: readonly Payment[]): Batch<Payment> {
	return { items: [...payments], cents: payments.reduce((sum, payment) => sum + payment.cents, 0) };
}
