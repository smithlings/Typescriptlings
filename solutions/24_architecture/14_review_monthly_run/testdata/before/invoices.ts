/** A child of the nursery, with what one month needs. */
export interface Child {
	id: number;
	email: string;
	/** The birthday, such as "2023-05-20". */
	born: string;
	/** The days that the child was booked for in this month. */
	days: number;
}

export interface Invoice {
	childId: number;
	email: string;
	/** Such as "2026-05". */
	month: string;
	cents: number;
}

const DAY_CENTS = 4_200;

/** What a family pays for one month. The office may ask for any month again, also years later. */
export function invoiceFor(child: Child, month: string): Invoice {
	return { childId: child.id, email: child.email, month, cents: child.days * DAY_CENTS };
}
