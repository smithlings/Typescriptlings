// Sound: puts the rule into a file of its own that both import. A mistake is repaired once, and a wish of one owner touches both programs
const ROOM = 24;

/** Cuts a name after the last whole word that fits. */
export function shorten(name: string): string {
	if (name.length <= ROOM) return name;
	const start = name.slice(0, ROOM - 1);
	const end = name[ROOM - 1] === " " ? start.length : start.lastIndexOf(" ");
	return `${end > 0 ? start.slice(0, end) : start}…`;
}
