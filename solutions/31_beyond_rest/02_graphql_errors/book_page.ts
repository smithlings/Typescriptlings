// With REST, the status says whether a request worked. A GraphQL query asks for many
// things at once, and some can fail while others work. So the answer has two parts:
//
//	{ "data": { "city": { "name": "Bonn", "weather": null } },
//	  "errors": [{ "message": "no answer", "path": ["city", "weather"] }] }
//
// A field that fails becomes null, and `path` says which one it was. In a field with
// a `!` null is not allowed, so the object around it becomes null, or the one around
// that. The status is 2xx all the same: `res.ok` only says that the query ran.
//
// The schema of the bookshop is in server.ts. While the service for the reviews was
// down, its pages said "Nobody has reviewed this book yet".
//
// Done when: `bookPage` tells what is missing from what failed in the `Services` of
// the `bookshop`:
//  - It resolves with the `BookPage`, and with undefined if there is no such book.
//  - `reviews` is [] if readers cannot review the book, and "unavailable" if they
//    or one of them failed. The rest of the page is there.
//  - If the title or the price failed, it rejects with the server's message in its own.
import { z } from "zod";

export interface BookPage {
	title: string;
	cents: number;
	reviews: { stars: number; text: string }[] | "unavailable";
}

/** Sends a query with its variables to the server. */
export type Send = (query: string, variables: Record<string, unknown>) => Promise<Response>;

const Answer = z.object({
	data: z.object({
		book: z
			.object({
				title: z.string(),
				cents: z.number(),
				reviews: z.array(z.object({ stars: z.number(), text: z.string() })).nullable(),
			})
			.nullable(),
	}),
	errors: z.array(z.object({ message: z.string(), path: z.array(z.union([z.string(), z.number()])).optional() })).default([]),
});

const QUERY = "query Page($id: ID!) { book(id: $id) { title cents reviews { stars text } } }";

export async function bookPage(send: Send, id: string): Promise<BookPage | undefined> {
	const res = await send(QUERY, { id });
	if (!res.ok) throw new Error(`book ${id}: ${res.status} ${await res.text()}`);
	const { data, errors } = Answer.parse(await res.json());
	if (data.book === null) {
		if (errors.length > 0) throw new Error(`book ${id}: ${errors.map((e) => e.message).join(", ")}`);
		return undefined;
	}
	const reviewsFailed = errors.some((e) => e.path?.[0] === "book" && e.path[1] === "reviews");
	return { ...data.book, reviews: reviewsFailed ? "unavailable" : (data.book.reviews ?? []) };
}
