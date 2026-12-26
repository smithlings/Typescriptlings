interface Reading {
	at: string;
	litres: number;
}

function dailyAverage(readings: readonly Reading[]): Map<string, number> {
	const days = Map.groupBy(readings, (reading) => reading.at.slice(0, 10));
	const out = new Map<string, number>();
	for (const [day, ofDay] of days) {
		out.set(day, ofDay.reduce((sum, reading) => sum + reading.litres, 0) / ofDay.length);
	}
	return out;
}

export { dailyAverage };
