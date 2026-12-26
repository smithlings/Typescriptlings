// Wrong: adds one hour to UTC, and from the end of March it is two
// Caught by: three weeks later there is summer time, and midnight in Berlin is an hour earlier
import { today } from "./day.ts";
import { plan } from "./plan.ts";

/** How many seats are left, by the id of the showing. */
const left = new Map(plan.map(({ id, seats }) => [id, seats]));

/** For the ticket desk and the website. */
export function sell(id: number, seats: number): void {
	const free = left.get(id);
	if (free === undefined || free < seats) throw new Error(`showing ${id} has no ${seats} seats left`);
	left.set(id, free - seats);
}

/** The lines for the screen in the foyer. */
export function board(): string[] {
	const day = today();
	const heading = `Films on ${day}`;
	const films = plan.filter((showing) => showing.day === day);
	if (films.length === 0) return [heading, "We are closed today"];
	return [heading, ...films.map(({ id, time, film }) => `${time} ${film}, ${left.get(id)} seats left`)];
}
