// INC-0318, from the manager of a cinema in Berlin:
//
//	On Saturday at ten the screen in the foyer showed Friday's films. I rang, and you
//	looked at it on your computer, where it was right. On Sunday it was still
//	Friday's. On Monday after lunch it was right again, and nobody had told me
//	anything. This morning, Tuesday, it shows Monday's films.
//
// evidence.md has the log of these days. Read it with board.ts, day.ts and plan.ts,
// then fill in PREDICT.md.
//
// Done when: the program can run for weeks, and:
//  - `board` always returns the heading and the films of the day that it is in
//    Berlin, in summer time too. The first visitor after midnight gets the new day.
//  - on a day without films the second line is "We are closed today".
//  - seats that were sold with `sell`, today or days ahead, stay sold.
// `board` and `sell` are called as before. The tests move the clock of `Date`.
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
