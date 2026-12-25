function latest(published: readonly string[]): string | undefined {
	return published.toSorted().at(-1);
}

export { latest };
