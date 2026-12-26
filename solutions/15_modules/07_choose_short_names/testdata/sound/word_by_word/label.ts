// Sound: adds one word after the other for as long as there is room
const ROOM = 24;
export function labelText(name: string): string {
	if (name.length <= ROOM) return name;
	let text = "";
	for (const [i, word] of name.split(" ").entries()) {
		const next = i === 0 ? word : `${text} ${word}`;
		if (next.length > ROOM - 1) break;
		text = next;
	}
	return `${text || name.slice(0, ROOM - 1)}…`;
}
