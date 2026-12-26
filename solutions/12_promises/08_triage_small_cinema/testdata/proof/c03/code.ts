async function withLimit<T>(work: Promise<T>, ms: number): Promise<T | undefined> {
	const limit = new Promise<undefined>((resolve) => {
		setTimeout(() => resolve(undefined), ms);
	});
	return Promise.race([work, limit]);
}

export { withLimit };
