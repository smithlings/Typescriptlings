async function answer(
	used: Map<string, number>,
	visitor: string,
	question: string,
	ask: (question: string) => Promise<string>,
): Promise<string> {
	const count = used.get(visitor) ?? 0;
	if (count >= 3) return "Please sign in to ask more.";
	const text = await ask(question);
	used.set(visitor, count + 1);
	return text;
}

export { answer };
