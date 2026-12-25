type Pack = { id: string; until: string };
type Clock = () => Temporal.PlainDate;

export let sellable = (packs: readonly Pack[], clock: Clock): Pack[] =>
	packs.filter((pack) => Temporal.PlainDate.compare(clock(), Temporal.PlainDate.from(pack.until)) <= 0);

export function use(other: typeof sellable): void {
	sellable = other;
}
