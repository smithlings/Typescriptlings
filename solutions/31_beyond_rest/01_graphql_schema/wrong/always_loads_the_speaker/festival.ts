// Wrong: loads every speaker, also for a query that wants only titles
// Caught by: the app on the phone gets titles, and nobody looks for a speaker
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

export function createApp(store: Store): Hono {
	// The root object has the resolvers for the fields of Query. A resolver gets the arguments of its field first.
	const root = {
		talks: async ({ day }: { day: string }) => {
			const talks = await store.talksOn(day);
			return Promise.all(talks.map(async ({ id, title, speakerId }) => ({ id, title, speaker: await store.speaker(speakerId) })));
		},
	};
	return graphqlApp(({ query, variables }) => graphql({ schema, rootValue: root, source: query, variableValues: variables }));
}
