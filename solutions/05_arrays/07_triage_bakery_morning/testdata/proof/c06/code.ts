const printer = {
	shop: "Lenz Bakery",
	label(bread: string): string {
		return `${bread}, ${this.shop}`;
	},
};

function labels(breads: readonly string[]): string[] {
	return breads.map(printer.label);
}

export { labels, printer };
