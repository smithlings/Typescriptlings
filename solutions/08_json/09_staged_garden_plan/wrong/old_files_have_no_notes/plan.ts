// Wrong: reads the notes as if every file had them, so a plan of stage 1 cannot be opened
// Caught by: stage 2: a file of stage 1 opens with empty notes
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

const VERSION = 3;

/** What stands in a file. Version 1 has no notes and no days, and 1 and 2 have the width in metres and no version. */
interface PlanFile {
	version?: number;
	name: string;
	beds: {
		name: string;
		width?: number;
		widthCm?: number;
		plants: { name: string; count: number; sown?: string | undefined }[];
		notes: Record<string, string>;
	}[];
}

export function save(plan: Plan): string {
	const file: PlanFile = {
		version: VERSION,
		name: plan.name,
		beds: plan.beds.map((bed) => ({
			name: bed.name,
			widthCm: Math.round(bed.width * 100),
			plants: bed.plants.map(({ name, count, sown }) => ({ name, count, sown: sown?.toISOString().slice(0, 10) })),
			notes: Object.fromEntries(bed.notes),
		})),
	};
	return JSON.stringify(file);
}

export function load(text: string): Plan {
	const file: PlanFile = JSON.parse(text);
	const { version = 1 } = file;
	if (version > VERSION) throw new Error(`this plan has version ${version}, and the app only knows ${VERSION}. Please update the app`);
	return {
		name: file.name,
		beds: file.beds.map((bed) => ({
			name: bed.name,
			width: bed.widthCm === undefined ? (bed.width ?? 0) : bed.widthCm / 100,
			plants: bed.plants.map(({ name, count, sown }) => (sown === undefined ? { name, count } : { name, count, sown: new Date(sown) })),
			notes: new Map(Object.entries(bed.notes)),
		})),
	};
}
