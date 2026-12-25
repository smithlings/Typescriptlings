// I AM NOT DONE

// When a loop needs the position as well as the value, ask for both instead
// of keeping a counter by hand. A hand-kept counter is one more variable to
// start right and to remember to step.
//
//	for (const [sku, cents] of Object.entries(prices)) { ... }
//
// `Object.entries` gives every key as text, and "0" + 1 is "01". An array has
// a method `entries()` of its own, and there the position is a number.
//
// TODO:
//  1. Find what is wrong with the hand-kept counter.
//  2. Take the position from the array instead, numbering from 1.
//
// Done when: `leaderboard` numbers players from 1, and `scores` pairs each
// name with its score.
export function leaderboard(players: readonly string[]): string[] {
	const lines: string[] = [];
	let i = 0;
	for (const name of players) {
		lines.push(`${i}. ${name}`);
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
