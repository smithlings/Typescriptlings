// Wrong: throws away the whole page because the reviews failed
// Caught by: the reviews are down, and the page says so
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
	if (errors.length > 0) throw new Error(`book ${id}: ${errors.map((e) => e.message).join(", ")}`);
	return data.book === null ? undefined : { ...data.book, reviews: data.book.reviews ?? [] };
}
