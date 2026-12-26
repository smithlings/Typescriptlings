// Wrong: turns every text that looks like a day into a Date, also the name of a plan
// Caught by: a plan that was saved comes back
export interface Plant { name: string; count: number; sown?: Date | undefined }
export interface Bed { name: string; width: number; plants: Plant[]; notes?: Map<string, string> }
export interface Plan { name: string; beds: Bed[] }
/** A bed that is called "2026-04-12", or a note with only a day in it, comes back as a Date. */
export const save = (plan: Plan): string =>
	JSON.stringify({
		version: 3,
		name: plan.name,
		beds: plan.beds.map(({ width, notes, plants, name }) => ({
			name,
			widthCm: Math.round(width * 100),
			notes: Object.fromEntries(notes ?? []),
			plants: plants.map((plant) => ({ ...plant, sown: plant.sown?.toISOString().slice(0, 10) })),
		})),
	});
export function load(text: string): Plan {
	const file = JSON.parse(text, (_key, value) => (typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) ? new Date(value) : value));
	if (file.version > 3) throw new Error(`version ${file.version}`);
	return {
		name: file.name,
		beds: file.beds.map((bed: any) => ({
			name: bed.name,
			width: bed.width ?? bed.widthCm / 100,
			plants: bed.plants,
			notes: new Map(Object.entries(bed.notes ?? {})),
		})),
	};
}
