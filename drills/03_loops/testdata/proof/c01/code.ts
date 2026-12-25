function totalWeight(lines: readonly string[]): number {
	let kilograms = 0;
	for (const line of lines) kilograms += Number.parseInt(line, 10);
	return kilograms;
}

export { totalWeight };
