// I AM NOT DONE

// map.get(key) returns undefined for a missing key, and its type says so:
// Map<string, boolean>.get gives boolean | undefined. This repo also turns on
// noUncheckedIndexedAccess, so array[i] and record[key] include undefined
// too. The compiler makes you decide what a missing entry means: a default,
// an error, or "not found" passed upward.
//
//	const limit = limits.get(plan);
//	if (limit === undefined) throw new Error(`no limit for ${plan}`);
//
// Done when: `isEnabled` returns the configured value of a flag, and false
// for a flag nobody configured.
export function isEnabled(flags: ReadonlyMap<string, boolean>, name: string): boolean {
	return flags.get(name);
}
