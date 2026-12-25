// Wrong: asserts only that the result is a positive number, which seconds are too
// Caught by: the example fails when parseDuration returns seconds, as version 1 did
const UNIT_MS = { h: 3_600_000, m: 60_000, s: 1000 } as const;

/**
 * Parses a duration such as "1h30m" or "45s" into milliseconds. Version 1
 * returned seconds; version 2 returns milliseconds, like `setTimeout`.
 *
 * @throws {RangeError} when the text is not a sequence of number-unit pairs.
 *
 * @example
 * ```ts
 * assert.ok(parseDuration("1m30s") > 0);
 * assert.throws(() => parseDuration("soon"), RangeError);
 * ```
 */
export function parseDuration(text: string): number {
	const parts = [...text.matchAll(/(\d+)([hms])/g)];
	if (parts.length === 0 || parts.map((part) => part[0]).join("") !== text) {
		throw new RangeError(`not a duration: ${JSON.stringify(text)}`);
	}
	return parts.reduce((ms, [, amount, unit]) => ms + Number(amount) * UNIT_MS[unit as keyof typeof UNIT_MS], 0);
}
