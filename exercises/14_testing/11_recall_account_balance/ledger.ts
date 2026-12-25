// I AM NOT DONE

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

function sum(ledger: readonly Entry[]): number {
	let total = 0;
	for (const entry of ledger) total += Number(entry.amount);
	return total;
}

export function balance(ledger: readonly Entry[]): string {
	const total = sum(ledger);
	const sign = total < 0 ? "-" : "";
	return `$${sign}${Math.abs(total).toFixed(2)}`;
}

export function settled(ledger: readonly Entry[]): boolean {
	return sum(ledger) === 0;
}
