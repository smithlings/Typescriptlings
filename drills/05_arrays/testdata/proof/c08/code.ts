function stickers(from: number, to: number, step: number): string[] {
	const sheet: string[] = [];
	for (let price = from; price <= to; price += step) {
		sheet.push(`${price.toFixed(2)} €`);
	}
	return sheet;
}

export { stickers };
