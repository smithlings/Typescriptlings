// I AM NOT DONE

// for...of walks the values of anything iterable: arrays, strings, Maps,
// Sets. It has an older look-alike, for...in, built for plain objects.
// Swapping one for the other compiles, runs, and quietly produces the wrong
// thing, so know which loop you wrote.
//
//	for (const ch of "abc") console.log(ch); // a, b, c
//
// TODO:
//  1. Work out what the loop in hashtags hands you on each turn.
//  2. Make it hand you each tag.
//
// Done when: `hashtags` returns "#typescript #node" for ["typescript", "node"].
export function hashtags(tags: readonly string[]): string {
	const out: string[] = [];
	for (const tag in tags) out.push(`#${tag}`);
	return out.join(" ");
}
