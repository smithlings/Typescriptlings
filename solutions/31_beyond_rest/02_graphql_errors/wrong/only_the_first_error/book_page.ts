// Wrong: looks at the first entry of errors only, and that can be the one for the reviews
// Caught by: a title that fails is an error too, also when the reviews fail with it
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
	const [first] = errors;
	const reviewsFailed = first?.path?.[1] === "reviews";
	if (first !== undefined && !reviewsFailed) throw new Error(`book ${id}: ${first.message}`);
	if (data.book === null) return undefined;
	return { ...data.book, reviews: reviewsFailed ? "unavailable" : (data.book.reviews ?? []) };
}
