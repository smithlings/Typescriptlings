interface List {
	id: string;
	version: number;
	items: string[];
}

interface Lists {
	load(id: string): Promise<List>;
	save(list: List): Promise<void>;
}

async function addItem(lists: Lists, id: string, item: string): Promise<void> {
	const list = await lists.load(id);
	await lists.save({ ...list, items: [...list.items, item] });
}

export { addItem };
