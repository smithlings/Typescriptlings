interface Stop {
	street: string;
	parcels: number;
}

function readRoute(text: string, parse: (line: string) => Stop) {
	const stops: Stop[] = [];
	const errors: string[] = [];
	for (const [i, line] of text.split("\n").entries()) {
		try {
			stops.push(parse(line));
		} catch (err) {
			errors.push(`line ${i + 1}: ${err instanceof Error ? err.message : err}`);
		}
	}
	return { stops, errors };
}

export { readRoute };
