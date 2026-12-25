import Type from "typebox";

const Part = Type.Object({ name: Type.String(), price: Type.Integer({ minimum: 1 }) });
type Part = Type.Static<typeof Part>;

/** A line in the app of the other cafe. */
function line(part: Part): string {
	return `${part.name}: ${part.price} euros`;
}

export { line };
