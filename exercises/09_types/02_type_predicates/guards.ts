// I AM NOT DONE

// A function whose return type is `value is T` is a type predicate: when it
// returns true, TypeScript narrows the argument to T at the call site. It
// lets you name a check once and reuse it, including in filter:
//
//	const isString = (v: unknown): v is string => typeof v === "string";
//	const names = values.filter(isString); // string[]
//
// Since TypeScript 5.5 the compiler infers simple predicates from arrow
// functions, but a named, exported guard documents the rule.
//
// TODO:
//  1. Give isSku a type predicate return type, so inStock is a string[].
export function isSku(value: unknown): boolean {
	return typeof value === "string" && /^[A-Z]{3}-\d+$/.test(value);
}

export function skus(values: readonly unknown[]): string[] {
	return values.filter(isSku);
}
