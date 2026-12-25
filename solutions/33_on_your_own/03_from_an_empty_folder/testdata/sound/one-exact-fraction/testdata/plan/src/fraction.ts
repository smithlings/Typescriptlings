/** An exact number: top / bottom, with a bottom above 0. */
export type Fraction = { readonly top: bigint; readonly bottom: bigint };

const divisor = (a: bigint, b: bigint): bigint => (b === 0n ? a : divisor(b, a % b));

export function fraction(top: bigint, bottom: bigint): Fraction {
	const d = divisor(top, bottom);
	return { top: top / d, bottom: bottom / d };
}

export const add = (a: Fraction, b: Fraction): Fraction => fraction(a.top * b.bottom + b.top * a.bottom, a.bottom * b.bottom);
export const times = (a: Fraction, b: Fraction): Fraction => fraction(a.top * b.top, a.bottom * b.bottom);

/** Two digits after the dot. Better a little too much than too little. */
export function roundUp({ top, bottom }: Fraction): string {
	const hundredths = (top * 100n + bottom - 1n) / bottom;
	return `${hundredths / 100n}.${String(hundredths % 100n).padStart(2, "0")}`;
}
