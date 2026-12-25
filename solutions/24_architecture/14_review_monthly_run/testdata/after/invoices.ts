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
	number: number;
}

const DAY_CENTS = 4_200;
/** Small children need more hands. */
const SMALL_DAY_CENTS = 5_600;

/** Whether the child has not turned three yet. */
function isSmall(child: Child): boolean {
	const third = Temporal.PlainDate.from(child.born).add({ years: 3 });
	return Temporal.PlainDate.compare(Temporal.Now.plainDateISO(), third) < 0;
}

/** What a family pays for one month. The office may ask for any month again, also years later. */
export function invoiceFor(child: Child, month: string, number: number): Invoice {
	const cents = child.days * (isSmall(child) ? SMALL_DAY_CENTS : DAY_CENTS);
	return { childId: child.id, email: child.email, month, cents, number };
}
