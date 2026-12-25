function lastTen(history: () => string[]): string[] {
	return history().reverse().slice(0, 10);
}

export { lastTen };
