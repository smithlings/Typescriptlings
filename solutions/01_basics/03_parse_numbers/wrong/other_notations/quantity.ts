// Wrong: Number also reads 0x10 as 16 and 1e2 as 100
// Caught by: anything that is not entirely a positive whole number is rejected
export function parseQuantity(input: string): number | undefined {
	const text = input.trim();
	if (text === "") return undefined;
	const n = Number(text);
	return Number.isInteger(n) && n >= 1 ? n : undefined;
}
