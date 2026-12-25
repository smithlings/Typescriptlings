function isSameTicket(a: readonly number[], b: readonly number[]): boolean {
	return a.toSorted().join(" ") === b.toSorted().join(" ");
}

export { isSameTicket };
