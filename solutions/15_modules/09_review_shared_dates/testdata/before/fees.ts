const PER_DAY = 450;

function daysBetween(from: Date, to: Date): number {
	return (to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000);
}

export function lateFeeCents(due: Date, back: Date): number {
	return Math.max(0, daysBetween(due, back)) * PER_DAY;
}
