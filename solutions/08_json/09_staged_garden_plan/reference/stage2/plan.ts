export interface Plant {
	name: string;
	count: number;
	/** The day it was sown, if it was. */
	sown?: Date | undefined;
}

export interface Bed {
	name: string;
	/** In metres. */
	width: number;
	plants: Plant[];
	/** Each note has a title. */
	notes: Map<string, string>;
}

export interface Plan {
	name: string;
	beds: Bed[];
}

/** What stands in a file. Older files have no notes and no days. */
interface PlanFile {
	name: string;
	beds: {
		name: string;
		width: number;
		plants: { name: string; count: number; sown?: string | undefined }[];
		notes?: Record<string, string>;
	}[];
}

export function save(plan: Plan): string {
	const file: PlanFile = {
		name: plan.name,
		beds: plan.beds.map((bed) => ({
			name: bed.name,
			width: bed.width,
			plants: bed.plants.map(({ name, count, sown }) => ({ name, count, sown: sown?.toISOString().slice(0, 10) })),
			notes: Object.fromEntries(bed.notes),
		})),
	};
	return JSON.stringify(file);
}

export function load(text: string): Plan {
	const file: PlanFile = JSON.parse(text);
	return {
		name: file.name,
		beds: file.beds.map((bed) => ({
			name: bed.name,
			width: bed.width,
			plants: bed.plants.map(({ name, count, sown }) => (sown === undefined ? { name, count } : { name, count, sown: new Date(sown) })),
			notes: new Map(Object.entries(bed.notes ?? {})),
		})),
	};
}
