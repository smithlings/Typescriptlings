type WithId<Row> = Row extends { id: string } ? Row : never;

const stored = new Map<string, unknown>();

function save<Row>(row: WithId<Row>): void {
	stored.set((row as { id: string }).id, row);
}

function saveFile(file: string): number {
	const rows = JSON.parse(file);
	for (const row of rows) save(row);
	return rows.length;
}

export { save, saveFile, stored };
