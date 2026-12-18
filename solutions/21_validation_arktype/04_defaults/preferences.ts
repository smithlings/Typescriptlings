// Stored data outlives the code that wrote it. Preferences saved by last
// year's app have no digest field, because digests did not exist yet. If the
// reader requires it, every old row is "invalid"; if the reader makes it
// optional, every caller has to handle a missing value forever.
//
// arktype tells the two apart in the key and the value:
//
//	"note?": "string"           may be missing, and stays missing
//	uploadMb: "number = 10"     may be missing in the input, always there in the output
//
// So the input and output types differ: typeof T.inferIn has the second one
// optional, typeof T.infer has it required.
//
// Done when: `readPreferences` reads a full row as it is, gives a row saved
// before timezone and digest existed a timezone of "UTC" and a digest of
// "weekly", and throws for a digest it does not know.
import { type } from "arktype";

export const Preferences = type({
	timezone: "string = 'UTC'",
	digest: "'off' | 'daily' | 'weekly' = 'weekly'",
	"quietHours?": { start: "0 <= number.integer < 24", end: "0 <= number.integer < 24" },
});
export type Preferences = typeof Preferences.infer;

/**
 * Reads preferences from our own database. A row that does not fit is a bug
 * or a bad migration, not user error, so this throws.
 */
export function readPreferences(row: unknown): Preferences {
	return Preferences.assert(row);
}
