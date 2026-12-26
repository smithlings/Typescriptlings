import Type from "typebox";

const Repair = Type.Object({
	item: Type.String(),
	done: Type.Boolean(),
	minutes: Type.Integer({ minimum: 0 }),
});

function answer(repair: Type.Static<typeof Repair>): Response {
	return Response.json(repair);
}

export { answer };
