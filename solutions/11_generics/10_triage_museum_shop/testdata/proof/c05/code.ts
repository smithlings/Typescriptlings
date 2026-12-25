interface Tour {
	name: string;
	startsAt: string;
}

function nextOf<T extends { startsAt: string }>(plan: readonly T[], now: string): T | undefined {
	return plan.filter((item) => item.startsAt > now).sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1))[0];
}

function nextTour(tours: readonly Tour[], now: string): Tour | undefined {
	return nextOf(tours, now);
}

export { nextTour, type Tour };
