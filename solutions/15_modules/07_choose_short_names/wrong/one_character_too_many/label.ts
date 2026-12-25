// Wrong: a name of 25 characters stays whole, and the printer has room for 24
// Caught by: the label: a long name is cut after a whole word
const ROOM = 24;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM + 1) return name;
	const start = name.slice(0, ROOM - 1);
	const end = name[ROOM - 1] === " " ? start.length : start.lastIndexOf(" ");
	return `${end > 0 ? start.slice(0, end) : start}…`;
}
