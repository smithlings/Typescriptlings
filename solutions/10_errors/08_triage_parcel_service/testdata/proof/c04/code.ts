function agreedPrices(read: () => string): Record<string, number> {
	try {
		return JSON.parse(read());
	} catch {
		return {};
	}
}

export { agreedPrices };
