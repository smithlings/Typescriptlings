function doseMl(weight: string, mlPerKilo: number): number | undefined {
	const kilos = Number.parseFloat(weight);
	return kilos > 0 ? kilos * mlPerKilo : undefined;
}

export { doseMl };
