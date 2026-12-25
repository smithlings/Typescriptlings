interface Programme {
	cinema: string;
	films: string[];
}

async function region(loads: readonly (() => Promise<Programme>)[]): Promise<Programme[]> {
	const results = await Promise.allSettled(loads.map((load) => load()));
	return results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
}

export { region };
