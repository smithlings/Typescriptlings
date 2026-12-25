interface Runner {
	name: string;
	best: number;
}

const join = (name: string): string => JSON.stringify({ name, best: Number.POSITIVE_INFINITY });

function finish(line: string, seconds: number): string {
	const runner = JSON.parse(line) as Runner;
	if (seconds < runner.best) runner.best = seconds;
	return JSON.stringify(runner);
}

export { join, finish };
