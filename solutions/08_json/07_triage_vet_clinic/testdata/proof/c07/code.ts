function amount(byVet: number | null, standard: number): string {
	return `${byVet || standard} ml`;
}

export { amount };
