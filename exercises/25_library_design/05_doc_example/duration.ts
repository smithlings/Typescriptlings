// I AM NOT DONE

// The doc comment is what callers read in their editor's hover, and the
// @example in it is the code they copy. An example nobody runs goes stale:
// the function changes, the comment does not, and every caller who copies it
// starts with a bug. Write the example as code that asserts its result, and
// have a test run it, so a stale example fails the build like any other bug.
//
//	/**
//	 * @example
//	 * ```ts
//	 * assert.equal(add(2, 3), 5);
//	 * ```
//	 */
//
// The test in this folder pulls the ts block out of the doc comment below and
// runs it, with `assert` and `parseDuration` already imported. It then runs it
// against three broken versions of parseDuration.
//
// Done when: the example in `parseDuration`'s doc comment runs, and fails when
// the function returns seconds, reads only the first unit of a duration, or
// returns NaN for a text that is not a duration.
const UNIT_MS = { h: 3_600_000, m: 60_000, s: 1000 } as const;

/**
 * Parses a duration such as "1h30m" or "45s" into milliseconds. Version 1
 * returned seconds; version 2 returns milliseconds, like `setTimeout`.
 *
 * @throws {RangeError} when the text is not a sequence of number-unit pairs.
 *
 * @example
 * ```ts
 * // Reconnect after a minute and a half.
 * const seconds = parseDuration("1m30s"); // 90
 * setTimeout(reconnect, seconds * 1000);
 * ```
 */
export function parseDuration(text: string): number {
	const parts = [...text.matchAll(/(\d+)([hms])/g)];
	if (parts.length === 0 || parts.map((part) => part[0]).join("") !== text) {
		throw new RangeError(`not a duration: ${JSON.stringify(text)}`);
	}
	return parts.reduce((ms, [, amount, unit]) => ms + Number(amount) * UNIT_MS[unit as keyof typeof UNIT_MS], 0);
}
