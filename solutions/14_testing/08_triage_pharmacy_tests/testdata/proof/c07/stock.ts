type Pack = { id: string; until: string };

export let runningOut = (packs: readonly Pack[], today: string): Pack[] => {
	const last = Temporal.PlainDate.from(today).add({ days: 30 }).toString();
	return packs.filter((pack) => pack.until >= today && pack.until <= last);
};

export function use(other: typeof runningOut): void {
	runningOut = other;
}
