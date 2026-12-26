// A C-style loop, for (let i = 0; i < n; i++), makes you manage a counter,
// a bound and an index by hand, and each one is a place for an off-by-one.
// TypeScript code walks the values with for...of. When the position matters
// too, array.entries() hands over both.
//
//	for (const [i, name] of ["ada", "lin"].entries()) console.log(i, name);
//
// Done when: `agenda` numbers the meeting topics from 1, one per line, and
// agenda.ts has no hand-managed loop counter.
export function agenda(topics: readonly string[]): string {
	return topics.map((topic, i) => `${i + 1}. ${topic}`).join("\n");
}
