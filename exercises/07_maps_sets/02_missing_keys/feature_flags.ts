// I AM NOT DONE

// map.get(key) returns undefined for a missing key, and its type says so:
// Map<string, boolean>.get gives boolean | undefined. This repo also turns on
// noUncheckedIndexedAccess, so array[i] and record[key] include undefined
// too. The compiler makes you decide what a missing entry means.
//
//	const limit = limits.get(plan) ?? DEFAULT_LIMIT;
//
// Decide on purpose: a default, an error, or "not found" passed upward.
//
// TODO:
//  1. A flag nobody configured is off. Say so explicitly.
export function isEnabled(flags: ReadonlyMap<string, boolean>, name: string): boolean {
	return flags.get(name);
}
