export function pad(digits: string, width: number): string {
	if (!/^\d+$/.test(digits)) throw new TypeError(`not a number: "${digits}"`);
	return digits.padStart(width, "0");
}
