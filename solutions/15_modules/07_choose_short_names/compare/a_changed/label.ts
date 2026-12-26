const ROOM = 18;

/** The first line on the label of a parcel. */
export function labelText(name: string): string {
	if (name.length <= ROOM) return name;
	const comma = name.lastIndexOf(",");
	const colour = comma === -1 ? "" : name.slice(comma);
	const room = ROOM - colour.length;
	const start = name.slice(0, room - 1);
	const end = name[room - 1] === " " ? start.length : start.lastIndexOf(" ");
	return `${end > 0 ? start.slice(0, end) : start}.${colour}`;
}
