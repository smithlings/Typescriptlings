// Stored data outlives the code that wrote it. Preferences saved by last
// year's app have no digest field, because digests did not exist yet. A
// default fills the gap as the data is read, so the rest of the code never
// sees a missing value:
//
//	const Limits = type({ uploadMb: "number = 10", "note?": "string" });
//
// "key?" means the key may be missing and stays missing. "key: T = x" means
// it may be missing in the input and is always there in the output. So the
// input and output types differ: typeof T.inferIn has it optional, typeof
// T.infer has it required.
//
// An optional key may be absent, but not present with the value undefined.
//
// TODO:
//  1. Give timezone a default of 'UTC' and digest a default of 'weekly', so
//     rows saved before those settings existed still load.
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
