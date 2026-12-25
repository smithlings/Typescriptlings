// Sound: adds up from the inside out, and works out each fragment only once
import { buildSchema, type DocumentNode, execute, GraphQLError, parse, type SelectionSetNode, validate } from "graphql";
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

/** The cost of a selection set, with the cost of each fragment worked out once. */
function costOf(document: DocumentNode): number {
	const known = new Map<string, number>();
	const costOfSet = (set: SelectionSetNode | undefined): number =>
		(set?.selections ?? []).reduce((sum, selection) => {
			if (selection.kind === "FragmentSpread") return sum + costOfFragment(selection.name.value);
			const inside = costOfSet(selection.selectionSet);
			if (selection.kind === "InlineFragment") return sum + inside;
			return sum + 1 + inside * (LISTS.has(selection.name.value) ? 10 : 1);
		}, 0);
	const costOfFragment = (name: string): number => {
		const seen = known.get(name);
		if (seen !== undefined) return seen;
		const found = document.definitions.find((part) => part.kind === "FragmentDefinition" && part.name.value === name);
		const cost = found?.kind === "FragmentDefinition" ? costOfSet(found.selectionSet) : 0;
		known.set(name, cost);
		return cost;
	};
	return document.definitions.reduce((sum, part) => sum + (part.kind === "OperationDefinition" ? costOfSet(part.selectionSet) : 0), 0);
}

export function createApp(store: Store): Hono {
	const show = (person: Person) => ({
		name: person.name,
		bestFriend: async () => {
			const best = await store.person(person.bestFriendId);
			return best === undefined ? null : show(best);
		},
		friends: async () => (await store.friends(person.id)).map(show),
		photos: async () => (await store.photos(person.id)).map((url) => ({ url })),
	});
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
			if (costOf(document) > LIMIT) return { errors: [new GraphQLError("this query is too expensive")] };
			return await execute({ schema, document, rootValue: root, variableValues: variables });
		} catch (err) {
			if (err instanceof GraphQLError) return { errors: [err] };
			throw err;
		}
	});
}
