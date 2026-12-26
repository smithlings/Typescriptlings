function groupsOf<T>(items: readonly T[], size: number): T[][] {
	return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
}

async function rainPerFarm(farms: readonly string[], rain: (farm: string) => Promise<number>): Promise<number[]> {
	const groups = await Promise.all(
		groupsOf(farms, 20).map(async (group) => {
			const out: number[] = [];
			for (const farm of group) out.push(await rain(farm));
			return out;
		}),
	);
	return groups.flat();
}

export { rainPerFarm };
