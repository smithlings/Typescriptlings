function setting<T>(file: string, name: string): T {
	const all = JSON.parse(file);
	if (!(name in all)) throw new Error(`the settings have no ${name}`);
	return all[name];
}

function lastDayToReturn(file: string, bought: number): number {
	return bought + setting<number>(file, "returnDays");
}

export { lastDayToReturn, setting };
