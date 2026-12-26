function parseKilos(text: string): number {
	const kilos = text.trim() === "" ? Number.NaN : Number(text);
	if (!Number.isFinite(kilos) || kilos <= 0) {
		throw new RangeError(`not a weight: "${text}"`);
	}
	return kilos;
}

export { parseKilos };
