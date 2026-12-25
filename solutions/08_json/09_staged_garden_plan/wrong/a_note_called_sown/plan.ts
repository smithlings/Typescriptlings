// Wrong: turns every field with the name "sown" into a Date, also a note with that title
// Caught by: stage 2: a note can have any title and any text
export interface Plant { name: string; count: number; sown?: Date | undefined }
export interface Bed { name: string; width: number; plants: Plant[]; notes?: Map<string, string> }
export interface Plan { name: string; beds: Bed[] }
/** A note with the title "sown" comes back as an Invalid Date. */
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
	const file = JSON.parse(text, (key, value) => (key === "sown" ? new Date(value) : value));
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
