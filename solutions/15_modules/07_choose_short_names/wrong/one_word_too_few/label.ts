// Wrong: drops the last word even if it ends exactly where the room ends
// Caught by: the label: a long name is cut after a whole word
const ROOM = 24;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM) return name;
	const start = name.slice(0, ROOM - 1);
	const end = start.lastIndexOf(" ");
	return `${end > 0 ? start.slice(0, end) : start}…`;
}
