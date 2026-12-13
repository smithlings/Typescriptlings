// A hand-written interface next to a validator is two descriptions of one
// thing, and they drift: someone changes the schema and forgets the type, or
// the other way round. Write the schema once and derive the type from it:
//
//	const Tag = type({ name: "string", color: "string" });
//	type Tag = typeof Tag.infer;
//
// A value and a type may share a name, so Tag is both the validator and the
// type it produces.
//
// TODO:
//  1. Delete the interface and derive Product from the schema.
import { type } from "arktype";

export const Product = type({
	sku: "string",
	name: "string > 0",
	priceCents: "number.integer > 0",
	"tags?": "string[]",
});
export type Product = typeof Product.infer;

export function parseProduct(data: unknown): Product | undefined {
	const out = Product(data);
	return out instanceof type.errors ? undefined : out;
}
