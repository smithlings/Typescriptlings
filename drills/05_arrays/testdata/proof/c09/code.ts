function screen(degrees: readonly number[]): string {
	const last = degrees.at(-1);
	return last ? `${last} °C` : "no reading yet";
}

export { screen };
