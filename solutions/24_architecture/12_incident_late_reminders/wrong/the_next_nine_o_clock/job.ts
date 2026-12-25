// Wrong: works out for each mail when it is nine next, and a list of ten hours meets that morning
// Caught by: a list that takes until the morning, or until the next night, is no different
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
	const appointments = store.appointmentsOn(dayToRemind(clock));
	for (const appointment of appointments) {
		const customer = store.customer(appointment.customerId);
		if (customer.email === null) {
			summary.withoutAddress++;
			continue;
		}
		try {
			await mailer.plan({ to: customer.email, text: reminderText(customer.name, appointment.time), sendAt: sendTime(clock) });
			summary.planned++;
		} catch (error) {
			summary.failed++;
			log(`no reminder for ${customer.name}: ${error}`);
		}
	}
	log(`${appointments.length} appointments, ${summary.planned} reminders planned`);
	return summary;
}
