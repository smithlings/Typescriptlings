// Sound: a pattern allows only digits, before anything is converted
export function parseQuantity(input: string): number | undefined {
	const text = input.trim();
	return /^[0-9]+$/.test(text) && Number(text) >= 1 ? Number(text) : undefined;
}
