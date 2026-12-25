// I AM NOT DONE

// Before you fix code, break it. An input you found yourself shows what
// the code gets wrong, and it stays behind as a test that keeps the bug
// from coming back. parseDuration turns what an operator types into a
// config ("1h30m", "45s") into milliseconds. It passes every case in
// duration.test.ts and is still wrong. A table row is the cheapest test:
//
//	{ input: "2m", want: 120_000 },
//
// Done when: `breaking` in breaking.ts holds at least one row that the
// shipped code (frozen in original.ts) gets wrong, and `parseDuration`
// gets every row right, yours and the hidden ones. A `Row` whose `want` is
// "error" means the input must throw. Spaces around the text are allowed.
const UNIT_MS: Record<string, number> = { h: 3_600_000, m: 60_000, s: 1000 };

/** Parses a duration like "1h30m" or "45s" into milliseconds. */
export function parseDuration(text: string): number {
	let total = 0;
	for (const [, count, unit] of text.matchAll(/(\d+)([hms])/g)) {
		total += Number(count) * (UNIT_MS[unit ?? ""] ?? 0);
	}
	return total;
}
