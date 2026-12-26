// Wrong: a name that fits is changed as well
// Caught by: the label: a name that fits stays as it is
const ROOM = 24;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM) return name.trim();
	const start = name.slice(0, ROOM - 1);
	const end = name[ROOM - 1] === " " ? start.length : start.lastIndexOf(" ");
	return `${end > 0 ? start.slice(0, end) : start}…`;
}
