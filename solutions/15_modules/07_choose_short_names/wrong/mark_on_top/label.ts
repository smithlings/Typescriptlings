// Wrong: 24 characters and then the mark, which makes 25
// Caught by: the label: a long name is cut after a whole word
const ROOM = 24;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM) return name;
	const end = name.lastIndexOf(" ", ROOM);
	return `${name.slice(0, end > 0 ? end : ROOM - 1)}…`;
}
