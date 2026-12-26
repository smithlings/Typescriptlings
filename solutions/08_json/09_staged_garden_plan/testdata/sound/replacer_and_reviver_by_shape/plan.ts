// Sound: spreads the plan and translates only width, notes and days. A new plain field is saved without another line
export interface Plant {
	name: string;
	count: number;
	sown?: Date | undefined;
}
export interface Bed {
	name: string;
	width: number;
	plants: Plant[];
	notes?: Map<string, string>;
}
export interface Plan {
	name: string;
	beds: Bed[];
}
export const save = (plan: Plan): string =>
	JSON.stringify({
		version: 3,
		...plan,
		beds: plan.beds.map(({ width, notes, plants, ...bed }) => ({
			...bed,
			widthCm: Math.round(width * 100),
			notes: Object.fromEntries(notes ?? []),
			plants: plants.map((plant) => ({ ...plant, sown: plant.sown?.toISOString().slice(0, 10) })),
		})),
	});
export function load(text: string): Plan {
	const { version = 1, ...file } = JSON.parse(text);
	if (version > 3) throw new RangeError(`this file has version ${version}, please update the app`);
	for (const bed of file.beds) {
		if (bed.widthCm !== undefined) bed.width = bed.widthCm / 100;
		delete bed.widthCm;
		bed.notes = new Map(Object.entries(bed.notes ?? {}));
		for (const plant of bed.plants) if (plant.sown) plant.sown = new Date(plant.sown);
	}
	return file;
}
