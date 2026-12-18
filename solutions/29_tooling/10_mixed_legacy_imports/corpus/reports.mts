import {
	roundHalfEven,
	toCents,
} from "../lib/legacy-money.ts";

export const NOTE = 'see "legacy-money.ts" for the old rounding';

export async function legacyTotal(cents: number[]): Promise<number> {
	const { sum } = await import("./legacy-money.ts");
	return roundHalfEven(toCents(sum(cents)));
}
