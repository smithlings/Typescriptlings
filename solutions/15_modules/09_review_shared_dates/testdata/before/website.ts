function daysBetween(from: Date, to: Date): number {
	return (to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000);
}

export function whenBack(tool: string, today: Date, due: Date): string {
	const days = daysBetween(today, due);
	return days <= 0 ? `The ${tool} comes back today` : `The ${tool} is back in ${days} days`;
}
