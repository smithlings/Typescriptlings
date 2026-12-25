// Wrong: takes the day in the time zone of the tablet, and in New York that is the day before
// Caught by: stage 2: the tablet finds the day and the notes in the file
export interface Plant { name: string; count: number; sown?: Date | undefined }
export interface Bed { name: string; width: number; plants: Plant[]; notes?: Map<string, string> }
export interface Plan { name: string; beds: Bed[] }
interface FileBed { name: string; width?: number; widthCm?: number; plants: { name: string; count: number; sown?: string }[]; notes?: Record<string, string> }
interface File { version?: number; name: string; beds: FileBed[] }
export function save(plan: Plan): string {
	const beds: FileBed[] = plan.beds.map(({ name, width, plants, notes }) => ({
		name,
		widthCm: Math.round(width * 100),
		plants: plants.map(({ name, count, sown }) => ({ name, count, ...(sown && { sown: `${sown.getFullYear()}-${String(sown.getMonth() + 1).padStart(2, "0")}-${String(sown.getDate()).padStart(2, "0")}` }) })),
		notes: Object.fromEntries(notes ?? []),
	}));
	return JSON.stringify({ version: 3, name: plan.name, beds });
}
export function load(text: string): Plan {
	const file: File = JSON.parse(text);
	if (file.version !== undefined && file.version !== 3) throw new Error(`cannot open version ${file.version}`);
	return {
		name: file.name,
		beds: file.beds.map(({ name, width, widthCm, plants, notes }) => ({
			name,
			width: widthCm === undefined ? (width ?? 0) : widthCm / 100,
			plants: plants.map(({ name, count, sown }) => ({ name, count, sown: sown === undefined ? undefined : new Date(sown) })),
			notes: new Map(Object.entries(notes ?? {})),
		})),
	};
}
