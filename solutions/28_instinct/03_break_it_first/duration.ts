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
const PATTERN = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/;

/** Parses a duration like "1h30m" or "45s" into milliseconds. */
export function parseDuration(text: string): number {
	const match = PATTERN.exec(text.trim());
	if (match === null || text.trim() === "") {
		throw new Error(`not a duration: ${JSON.stringify(text)}`);
	}
	const [, h = "0", m = "0", s = "0"] = match;
	return Number(h) * 3_600_000 + Number(m) * 60_000 + Number(s) * 1000;
}
