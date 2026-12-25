interface Resort {
	weather(): Promise<string>;
	lifts(): Promise<string[]>;
	snow(): Promise<number>;
}

async function startPage(resort: Resort): Promise<string> {
	const [weather, lifts, snow] = await Promise.all([await resort.weather(), await resort.lifts(), await resort.snow()]);
	return `${weather}, ${lifts.length} lifts open, ${snow} cm of snow`;
}

export { startPage };
