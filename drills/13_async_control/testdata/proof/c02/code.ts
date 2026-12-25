function headlines(load: () => Promise<readonly string[]>): () => Promise<readonly string[]> {
	let kept: readonly string[] | undefined;
	return async () => {
		if (kept === undefined) {
			kept = await load();
		}
		return kept;
	};
}

export { headlines };
