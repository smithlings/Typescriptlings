type Draft<T> = { -readonly [Key in keyof T]: T[Key] };

const prices: { readonly chair: number; readonly table: number } = { chair: 90, table: 400 };

function draftOf<T extends object>(value: T): Draft<T> {
	return value;
}

function tryOut(chair: number): number {
	const draft = draftOf(prices);
	draft.chair = chair;
	return draft.chair + draft.table;
}

export { prices, tryOut };
