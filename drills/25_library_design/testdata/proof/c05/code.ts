interface Recipe {
	title: string;
	steps: string[];
}

function checkSteps(recipe: Recipe, problems: string[]): void {
	if (recipe.steps.length === 0) problems.push("The recipe has no steps.");
	for (const [i, step] of recipe.steps.entries()) {
		if (step.trim() === "") problems.push(`Step ${i + 1} is empty.`);
	}
}

export { checkSteps };
