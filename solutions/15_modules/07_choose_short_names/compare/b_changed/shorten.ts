/** Cuts a name after the last whole word that fits. `mark` shows that something is missing. */
export function shorten(name: string, room = 24, mark = "…"): string {
	if (name.length <= room) return name;
	const start = name.slice(0, room - 1);
	const end = name[room - 1] === " " ? start.length : start.lastIndexOf(" ");
	return `${end > 0 ? start.slice(0, end) : start}${mark}`;
}
