// The server of the bookshop. It belongs to another team, so leave it as it is.
import { buildSchema, graphql } from "graphql";
import type { Hono } from "hono";
import { graphqlApp } from "../_kit/graphql.ts";

/** Three services that the server asks. Each of them can fail. */
export interface Services {
	title(id: string): Promise<string | undefined>;
	cents(id: string): Promise<number>;
	reviews(id: string): Promise<{ stars: number; text: string }[] | null>;
}

const schema = buildSchema(`
	type Query {
		"Null when there is no such book."
		book(id: ID!): Book
	}

	type Book {
		title: String!
		cents: Int!
		"Null when readers cannot review this book."
		reviews: [Review!]
	}

	type Review {
		stars: Int!
		text: String!
	}
`);

export function bookshop(services: Services): Hono {
	const root = {
		book: async ({ id }: { id: string }) => {
			const title = await services.title(id);
			if (title === undefined) return null;
			return { title, cents: () => services.cents(id), reviews: () => services.reviews(id) };
		},
	};
	return graphqlApp(({ query, variables }) => graphql({ schema, rootValue: root, source: query, variableValues: variables }));
}
