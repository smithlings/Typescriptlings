import Type from "typebox";

const Entry = Type.Object({ item: Type.String(), place: Type.Integer() });
type Entry = Type.Static<typeof Entry>;

interface Row {
	item: string;
	place: number;
	phone: string;
}

function waitingList(rows: Row[]): Entry[] {
	return rows;
}

function answer(rows: Row[]): Response {
	return Response.json(waitingList(rows));
}

export { answer };
