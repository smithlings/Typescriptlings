interface Answer {
	office: string;
	sentAt: string;
}

function first(answers: readonly Answer[]): string | undefined {
	const times = answers.map((answer) => answer.sentAt).toSorted();
	return answers.find((answer) => answer.sentAt === times[0])?.office;
}

export { first };
