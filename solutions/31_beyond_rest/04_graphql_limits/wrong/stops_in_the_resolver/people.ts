// Wrong: counts while the query runs, so the work is done before it is refused
// Caught by: friends of friends of friends of friends are too expensive
import { buildSchema, execute, GraphQLError, parse, validate } from "graphql";
import type { Hono } from "hono";
import { graphqlApp } from "../_kit/graphql.ts";

export interface Person {
	id: string;
	name: string;
	bestFriendId: string;
}

export interface Store {
	person(id: string): Promise<Person | undefined>;
	/** At most 10 of them. */
	friends(id: string): Promise<Person[]>;
	/** The addresses of at most 10 photos. */
	photos(id: string): Promise<string[]>;
}

const schema = buildSchema(`
	type Query {
		person(id: ID!): Person
	}

	type Person {
		name: String!
		bestFriend: Person
		friends: [Person!]!
		photos: [Photo!]!
	}

	type Photo {
		url: String!
	}
`);

export const LIMIT = 1000;
export const LISTS: ReadonlySet<string> = new Set(["friends", "photos"]);

export function createApp(store: Store): Hono {
	let people = 0;
	const show = (person: Person) => {
		people += 1;
		if (people > LIMIT) throw new GraphQLError("the query is too expensive");
		return {
		name: person.name,
		bestFriend: async () => {
			const best = await store.person(person.bestFriendId);
			return best === undefined ? null : show(best);
		},
		friends: async () => (await store.friends(person.id)).map(show),
		photos: async () => (await store.photos(person.id)).map((url) => ({ url })),
	};
	};
	const root = {
		person: async ({ id }: { id: string }) => {
			const person = await store.person(id);
			return person === undefined ? null : show(person);
		},
	};
	return graphqlApp(async ({ query, variables }) => {
		// These are the three steps of the function `graphql` that you know.
		try {
			const document = parse(query);
			const errors = validate(schema, document);
			if (errors.length > 0) return { errors };
			return await execute({ schema, document, rootValue: root, variableValues: variables });
		} catch (err) {
			if (err instanceof GraphQLError) return { errors: [err] };
			throw err;
		}
	});
}
