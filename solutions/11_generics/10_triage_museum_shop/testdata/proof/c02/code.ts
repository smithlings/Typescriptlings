const OPENS = { shop: 9, cafe: 10, archive: 13 };

function namesOf<T extends object>(table: T): (keyof T)[] {
	return Object.keys(table) as (keyof T)[];
}

function openAt(hour: number): (keyof typeof OPENS)[] {
	return namesOf(OPENS).filter((room) => OPENS[room] <= hour);
}

export { namesOf, OPENS, openAt };
