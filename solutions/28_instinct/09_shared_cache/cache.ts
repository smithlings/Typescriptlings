export interface Plan {
	id: string;
	name: string;
	cents: number;
}

/** Loads the plan list once and hands the same list to every caller. */
export function createPlanCache(load: () => Plan[]): { get(): Plan[] } {
	let plans: Plan[] | undefined;
	return {
		get() {
			plans ??= load();
			return plans;
		},
	};
}
