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

let page = pageOf(today());

function pageOf(day: string) {
	return { day, heading: `Films on ${day}`, films: plan.filter((showing) => showing.day === day) };
}

/** The lines for the screen in the foyer. */
export function board(): string[] {
	const day = today();
	if (page.day !== day) page = pageOf(day);
	const { heading, films } = page;
	if (films.length === 0) return [heading, "We are closed today"];
	return [heading, ...films.map(({ id, time, film }) => `${time} ${film}, ${left.get(id)} seats left`)];
}
