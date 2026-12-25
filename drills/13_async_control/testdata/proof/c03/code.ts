const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

type Day = (typeof DAYS)[number];

async function weekMenu(load: (day: Day) => Promise<string>): Promise<string[]> {
	const dishes = await Promise.all(DAYS.map((day) => load(day)));
	return DAYS.map((day, i) => `${day}: ${dishes[i]}`);
}

export { weekMenu };
