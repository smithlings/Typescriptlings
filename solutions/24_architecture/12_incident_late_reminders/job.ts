// INC-0418, opened by a hair salon in Graz on Thursday, 4 March:
//
//	On Mondays some customers get no reminder. It comes a day late, on the morning
//	of the appointment, and says "tomorrow". Mrs Gruber stood here on a Wednesday
//	for that reason, and we had waited for her the day before. It happens on most
//	Mondays, never on another day, and only to some people.
//
// What the salon and the provider of the mails collected is in evidence.md, and
// all of it is true. Read it together with job.ts, rules.ts, store.ts and
// mailer.ts. Then fill in PREDICT.md.
//
// Done when: `planReminders` hands over every `Mail` with nine o'clock on the day
// before the appointment as its time, however long the list is, and also when the job
// starts a little later in the evening. One process does this night after night.
// The provider still takes one mail after the other, and sends a mail at once when
// its time is over. The tests bring a `Mailer`, a `Clock` and a `SalonStore` with the
// tables from `SCHEMA`.
import type { Mailer } from "./mailer.ts";
import { type Clock, dayToRemind, reminderText, sendTime } from "./rules.ts";
import type { SalonStore } from "./store.ts";

/** When the server starts the job, every night. At that time the last appointment is written down. */
export const START = "23:30";

export interface Deps {
	store: SalonStore;
	mailer: Mailer;
	clock: Clock;
	log: (line: string) => void;
}

export interface Summary {
	planned: number;
	withoutAddress: number;
	failed: number;
}

/** Hands the reminders for the day after tomorrow to the provider, which sends them in the morning. */
export async function planReminders({ store, mailer, clock, log }: Deps): Promise<Summary> {
	const summary: Summary = { planned: 0, withoutAddress: 0, failed: 0 };
	// The whole night has one date. The job can run past midnight, so the clock is read only once.
	const started = clock();
	const sendAt = sendTime(started);
	const appointments = store.appointmentsOn(dayToRemind(started));
	for (const appointment of appointments) {
		const customer = store.customer(appointment.customerId);
		if (customer.email === null) {
			summary.withoutAddress++;
			continue;
		}
		try {
			await mailer.plan({ to: customer.email, text: reminderText(customer.name, appointment.time), sendAt });
			summary.planned++;
		} catch (error) {
			summary.failed++;
			log(`no reminder for ${customer.name}: ${error}`);
		}
	}
	log(`${appointments.length} appointments, ${summary.planned} reminders planned`);
	return summary;
}
