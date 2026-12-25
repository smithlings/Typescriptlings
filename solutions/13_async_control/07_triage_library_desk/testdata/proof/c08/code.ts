interface ReadingList {
	name: string;
	open: boolean;
	books: string[];
}

const EMPTY: ReadingList = { name: "My list", open: false, books: ["Welcome to the library"] };

function newList(name: string): ReadingList {
	return { ...EMPTY, name };
}

export { newList };
