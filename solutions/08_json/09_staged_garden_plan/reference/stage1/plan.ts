export interface Plant {
	name: string;
	count: number;
}

export interface Bed {
	name: string;
	/** In metres. */
	width: number;
	plants: Plant[];
}

export interface Plan {
	name: string;
	beds: Bed[];
}

export function save(plan: Plan): string {
	return JSON.stringify(plan);
}

export function load(text: string): Plan {
	return JSON.parse(text);
}
