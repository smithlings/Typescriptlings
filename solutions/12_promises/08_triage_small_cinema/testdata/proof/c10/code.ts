interface Plan {
	films: string[];
}

async function bestPlan(plans: readonly Plan[], rate: (plan: Plan) => number): Promise<Plan | undefined> {
	let best: Plan | undefined;
	let most = Number.NEGATIVE_INFINITY;
	for (const plan of plans) {
		const points = rate(plan);
		if (points > most) {
			best = plan;
			most = points;
		}
	}
	return best;
}

export { bestPlan };
