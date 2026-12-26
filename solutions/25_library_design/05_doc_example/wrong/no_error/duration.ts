// Wrong: leaves out what happens with a text that is not a duration
// Caught by: the example fails when parseDuration returns NaN for a text that is not a duration
const UNIT_MS = { h: 3_600_000, m: 60_000, s: 1000 } as const;

/**
 * Parses a duration such as "1h30m" or "45s" into milliseconds. Version 1
 * returned seconds; version 2 returns milliseconds, like `setTimeout`.
 *
 * @throws {RangeError} when the text is not a sequence of number-unit pairs.
 *
 * @example
 * ```ts
 * assert.equal(parseDuration("1m30s"), 90_000);
 * ```
 */
export function parseDuration(text: string): number {
	const parts = [...text.matchAll(/(\d+)([hms])/g)];
	if (parts.length === 0 || parts.map((part) => part[0]).join("") !== text) {
		throw new RangeError(`not a duration: ${JSON.stringify(text)}`);
	}
	return parts.reduce((ms, [, amount, unit]) => ms + Number(amount) * UNIT_MS[unit as keyof typeof UNIT_MS], 0);
}
