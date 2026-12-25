// A REST address answers with the same fields for everybody. With GraphQL there is
// one address, and the client writes down which fields it wants. It gets those:
//
//	query:  { river(name: "Rhine") { km } }
//	answer: { "data": { "river": { "km": 1233 } } }
//
// The schema lists the types and fields that can be asked for. `!` means "never null",
// [Town!] is a list, and `ID` is a text that stands for one thing. A resolver finds the
// value of one field. Here it is a method of the object with that field, and it runs only
// when a query asks for the field:
//
//	type River { name: String! km: Int! towns: [Town!]! }
//	{ name: "Rhine", km: 1233, towns: () => store.townsAt("Rhine") }
//
// The website of a festival wants the speaker next to each talk. The app on the phone
// shows only the titles, and it should not become slower because of that.
//
// Done when: `createApp` answers queries for talks:
//  - A talk has a `speaker`, with a `name` and a `bio`.
//  - The `Store` is asked for a speaker only when the query asks for one.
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
			return talks.map(({ id, title, speakerId }) => ({ id, title, speaker: () => store.speaker(speakerId) }));
		},
	};
	return graphqlApp(({ query, variables }) => graphql({ schema, rootValue: root, source: query, variableValues: variables }));
}
