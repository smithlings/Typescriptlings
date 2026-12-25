// Sound: a talk is a class, and its method is the resolver
import { buildSchema, graphql } from "graphql";
import type { Hono } from "hono";
import { graphqlApp } from "../_kit/graphql.ts";

export interface Store {
	talksOn(day: string): Promise<{ id: string; title: string; speakerId: string }[]>;
	speaker(id: string): Promise<{ name: string; bio: string }>;
}

const schema = buildSchema(`
	type Query {
		talks(day: String!): [Talk!]!
	}

	type Talk {
		id: ID!
		title: String!
		speaker: Speaker!
	}

	type Speaker {
		name: String!
		bio: String!
	}
`);

class Talk {
	readonly id: string;
	readonly title: string;
	readonly #speakerId: string;
	readonly #store: Store;

	constructor(row: { id: string; title: string; speakerId: string }, store: Store) {
		this.id = row.id;
		this.title = row.title;
		this.#speakerId = row.speakerId;
		this.#store = store;
	}

	speaker() {
		return this.#store.speaker(this.#speakerId);
	}
}

export function createApp(store: Store): Hono {
	// The root object has the resolvers for the fields of Query. A resolver gets the arguments of its field first.
	const root = {
		talks: async ({ day }: { day: string }) => {
			const talks = await store.talksOn(day);
			return talks.map((row) => new Talk(row, store));
		},
	};
	return graphqlApp(({ query, variables }) => graphql({ schema, rootValue: root, source: query, variableValues: variables }));
}
