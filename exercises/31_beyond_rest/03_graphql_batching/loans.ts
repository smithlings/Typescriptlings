// I AM NOT DONE

// A resolver knows one object and finds one field of it. That keeps it simple, and it
// has a price: a page with 30 loans calls the resolver for the borrower 30 times, and
// each call goes to the database. One query, 31 database calls: people call it "N+1".
//
// The way out is a batch. A resolver says which id it needs and gets a promise. When
// all resolvers that can run have said theirs, one call fetches all of the ids.
// `setImmediate` runs a function after the work that is ready now:
//
//	setImmediate(() => console.log("second")); console.log("first");
//
// A resolver gets the context as its second argument. It is made for each request and
// holds what belongs to that request, such as the person who asks.
//
// Done when: `createApp` answers as before, and asks the `Store` for members rarely:
//  - `members` is called at most once for all borrowers and once for all sponsors of
//    one request, with each id once, and not at all if the query wants no member.
//  - Everybody still sees only the phone numbers that the store shows them, also when
//    two requests arrive together.
//  - A member without a `MemberRow` is null. If the store fails, the answer has the error.
import { buildSchema, graphql } from "graphql";
import type { Hono } from "hono";
import { graphqlApp } from "../_kit/graphql.ts";

export interface MemberRow {
	id: string;
	name: string;
	phone: string | null;
	sponsorId: string | null;
}

export interface Store {
	loans(): Promise<{ title: string; memberId: string }[]>;
	/**
	 * One call to the database. The rows come in any order, and an id that does not exist has none.
	 * The phone is null unless the viewer may see it.
	 */
	members(ids: readonly string[], viewer: string): Promise<MemberRow[]>;
}

const schema = buildSchema(`
	type Query {
		loans: [Loan!]!
	}

	type Loan {
		title: String!
		borrower: Member
	}

	type Member {
		name: String!
		phone: String
		sponsor: Member
	}
`);

interface Context {
	store: Store;
	viewer: string;
}

/** The member with this id as the schema describes it, or null. */
async function member(id: string, context: Context) {
	const [row] = await context.store.members([id], context.viewer);
	if (row === undefined) return null;
	const { name, phone, sponsorId } = row;
	return { name, phone, sponsor: (_args: unknown, ctx: Context) => (sponsorId === null ? null : member(sponsorId, ctx)) };
}

export function createApp(store: Store): Hono {
	const root = {
		loans: async () => {
			const loans = await store.loans();
			return loans.map(({ title, memberId }) => ({ title, borrower: (_args: unknown, ctx: Context) => member(memberId, ctx) }));
		},
	};
	return graphqlApp(({ query, variables, headers }) => {
		// This header stands for a real login. Chapter 26 shows one.
		const viewer = headers.get("x-member") ?? "";
		const contextValue: Context = { store, viewer };
		return graphql({ schema, rootValue: root, contextValue, source: query, variableValues: variables });
	});
}
