// Wrong: a long first word has no space to cut at, and its last letter goes missing
// Caught by: the label: a first word that is too long is cut
const ROOM = 24;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM) return name;
	const start = name.slice(0, ROOM - 1);
	const end = name[ROOM - 1] === " " ? start.length : start.lastIndexOf(" ");
	return `${start.slice(0, end)}…`;
}
