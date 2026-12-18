// I AM NOT DONE

// A hand-written interface next to a validator is two descriptions of one
// thing, and they drift: someone changes the schema and forgets the type, or
// the other way round, and the compiler checks your code against the wrong
// one. A schema already knows the type it produces:
//
//	const Tag = type({ name: "string", color: "string" });
//	typeof Tag.infer; // { name: string; color: string }
//
// A value and a type may share a name, so one name can be both the validator
// and the type it produces.
//
// Done when: `parseProduct` returns a valid product and undefined for an
// invalid one, and the `Product` type has exactly the fields the schema
// checks, tags included, with the same types.
import { type } from "arktype";

export const Product = type({
	sku: "string",
	name: "string > 0",
	priceCents: "number.integer > 0",
	"tags?": "string[]",
});
export interface Product {
	sku: number;
	name: string;
	priceCents: number;
}

export function parseProduct(data: unknown): Product | undefined {
	const out = Product(data);
	return out instanceof type.errors ? undefined : out;
}
