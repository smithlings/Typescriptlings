interface Printer {
	print(text: string): Promise<void>;
}

async function printLabels(printer: Printer, shelf: readonly { code: string; title: string }[]): Promise<void> {
	for (const book of shelf) {
		await printer.print(`${book.code} ${book.title}`);
	}
}

export { printLabels, type Printer };
