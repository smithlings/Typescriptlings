// Wrong: Object.entries gives the position as text, and "0" + 1 is "01"
// Caught by: players are numbered from 1
export function leaderboard(players: readonly string[]): string[] {
	const lines: string[] = [];
	for (const [i, name] of Object.entries(players)) {
		lines.push(`${i + 1}. ${name}`);
	}
	return lines;
}

/**
 * Formats {"ada": 3, "linus": 1} as ["ada: 3", "linus: 1"]. A `Record<string, number>` is an
 * object with a number in every field. `map` makes a new array with one result for each element.
 */
export function scores(byPlayer: Readonly<Record<string, number>>): string[] {
	return Object.entries(byPlayer).map(([name, score]) => `${name}: ${score}`);
}
