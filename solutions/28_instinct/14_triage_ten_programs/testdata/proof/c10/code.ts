function boardLine(name: string): string {
	return name.slice(0, 12).padEnd(12);
}

export { boardLine };
