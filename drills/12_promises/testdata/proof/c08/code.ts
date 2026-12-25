async function picturePage(id: string, load: (id: string) => Promise<string>, count: (id: string) => Promise<void>): Promise<string> {
	const page = await load(id);
	void count(id);
	return page;
}

export { picturePage };
