// Sound: sorts the errors into those of the reviews and all others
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
	const fatal = errors.filter((e) => e.path?.[1] !== "reviews");
	if (fatal.length > 0) throw new Error(`book ${id}: ${fatal.map((e) => e.message).join(", ")}`);
	if (data.book === null) return undefined;
	return { ...data.book, reviews: errors.length > 0 ? "unavailable" : (data.book.reviews ?? []) };
}
