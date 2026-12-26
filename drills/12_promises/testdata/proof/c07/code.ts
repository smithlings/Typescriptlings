interface Step {
	name: string;
	sql: string;
}

async function migrate(steps: readonly Step[], run: (sql: string) => Promise<void>): Promise<string[]> {
	await Promise.all(steps.map((step) => run(step.sql)));
	return steps.map((step) => step.name);
}

export { migrate };
