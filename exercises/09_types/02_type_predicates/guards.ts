// I AM NOT DONE

// A function whose return type is `value is T` is a type predicate: when it
// returns true, TypeScript narrows the argument to T at the call site, and
// filter narrows the array it returns. It names a check once for reuse:
//
//	const isDate = (v: unknown): v is Date => v instanceof Date;
//
// `x instanceof Date` asks whether the class Date made x.
//
// A function that returns plain boolean tells the compiler nothing about its
// argument, however careful the check inside.
//
// Done when: `isSku` accepts strings like "MUG-1", and `skus` keeps only those,
// typed as string[].
export function isSku(value: unknown): boolean {
	return typeof value === "string" && /^[A-Z]{3}-\d+$/.test(value);
}

export function skus(values: readonly unknown[]): string[] {
	return values.filter(isSku);
}
