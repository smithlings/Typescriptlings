// Wrong: counts the fields of the query and leaves out what stands in a fragment
// Caught by: fragments do not hide the cost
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

/** Throws when the query costs more than the limit. It needs a document that is valid. */
function checkCost(document: DocumentNode): void {
	let cost = 0;
	const add = (set: SelectionSetNode | undefined, times: number): void => {
		for (const selection of set?.selections ?? []) {
			if (selection.kind === "Field") {
				cost += times;
				// Stops at once, because a query can also be made so that counting it takes long.
				if (cost > LIMIT) throw new GraphQLError(`the query is too expensive, the limit is ${LIMIT}`);
				add(selection.selectionSet, LISTS.has(selection.name.value) ? times * 10 : times);
			}
		}
	};
	for (const part of document.definitions) if (part.kind === "OperationDefinition") add(part.selectionSet, 1);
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
			checkCost(document);
			return await execute({ schema, document, rootValue: root, variableValues: variables });
		} catch (err) {
			if (err instanceof GraphQLError) return { errors: [err] };
			throw err;
		}
	});
}
