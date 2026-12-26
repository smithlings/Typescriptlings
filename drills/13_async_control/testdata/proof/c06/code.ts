interface Comment {
	text: string;
	answers: string[];
}

async function count(id: string, load: (id: string) => Promise<Comment>): Promise<number> {
	const comment = await load(id);
	const below = await Promise.all(comment.answers.map((answer) => count(answer, load)));
	return below.reduce((sum, n) => sum + n, 1);
}

export { count };
