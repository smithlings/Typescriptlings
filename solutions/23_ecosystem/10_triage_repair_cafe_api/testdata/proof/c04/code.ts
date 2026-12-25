import Type from "typebox";

const Answer = Type.Object({ item: Type.String(), helper: Type.Optional(Type.String()) });

interface Repair {
	item: string;
	helper: string | undefined;
}

function answer({ item, helper }: Repair): Response {
	return Response.json({ item, helper });
}

export { Answer, answer };
