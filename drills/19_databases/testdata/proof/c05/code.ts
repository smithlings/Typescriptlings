function nextThree(dates: readonly Date[]): Date[] {
	return dates.toSorted().slice(0, 3);
}

export { nextThree };
