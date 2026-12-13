// I AM NOT DONE

// When a loop needs the position as well as the value, ask for both instead
// of keeping a counter by hand:
//
//	for (const [i, player] of players.entries()) { ... }
//
// For objects, Object.entries(obj) gives [key, value] pairs to loop over the
// same way.
//
// TODO:
//  1. Number the lines from 1, using entries().
export function leaderboard(players: readonly string[]): string[] {
	const lines: string[] = [];
	let i = 0;
	for (const name of players) {
		lines.push(`${i}. ${name}`);
	}
	return lines;
}

/** Formats {"ada": 3, "linus": 1} as ["ada: 3", "linus: 1"]. */
export function scores(byPlayer: Readonly<Record<string, number>>): string[] {
	return Object.entries(byPlayer).map(([name, score]) => `${name}: ${score}`);
}
