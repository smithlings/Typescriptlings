function average(answers: readonly string[]): number | undefined {
	let sum = 0;
	let count = 0;
	for (const answer of answers) {
		const mark = Number(answer);
		if (Number.isNaN(mark)) continue;
		sum += mark;
		count++;
	}
	return count === 0 ? undefined : sum / count;
}

export { average };
