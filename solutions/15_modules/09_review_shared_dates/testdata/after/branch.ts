import { nextOpenDay } from "./dates/index.ts";

/** This branch of the tool hire. It is closed on Mondays. */
export const branch = { name: "Harbour Street", closedOn: 1 };

/** For the sign at the door. */
export function doorSign(today: Date): string {
	return nextOpenDay(today) === today ? "Open" : `Open again on ${nextOpenDay(today).toISOString().slice(0, 10)}`;
}
