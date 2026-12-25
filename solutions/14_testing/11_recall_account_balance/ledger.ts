// The account page of a billing system. A ledger is a list of entries in
// dollars, as the payment provider's CSV export writes them: "12.10" for a
// charge and "-12.10" for a refund or a payment. The page shows the balance
// and whether the account is settled, which is what lets the customer
// close it.
//
// Support reports customers who have paid every charge exactly and are
// still told they cannot close their account.
//
// Done when: `balance` formats the sum of a ledger's `Entry` amounts to the
// cent, and `settled` is true exactly when that sum is zero, for any
// ledger.
export interface Entry {
	note: string;
	amount: string;
}

/** The sum in whole cents: each amount becomes cents before it is added. */
function sum(ledger: readonly Entry[]): number {
	let cents = 0;
	for (const entry of ledger) cents += Math.round(Number(entry.amount) * 100);
	return cents;
}

export function balance(ledger: readonly Entry[]): string {
	const cents = sum(ledger);
	const sign = cents < 0 ? "-" : "";
	return `$${sign}${(Math.abs(cents) / 100).toFixed(2)}`;
}

export function settled(ledger: readonly Entry[]): boolean {
	return sum(ledger) === 0;
}
