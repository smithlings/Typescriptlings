// Sound: a function instead of a class, and a member is fetched only once in a request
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

/** One promise for each id, and a list of the ids that the next call will fetch. */
function batchFor(store: Store, viewer: string): (id: string) => Promise<MemberRow | undefined> {
	const known = new Map<string, PromiseWithResolvers<MemberRow | undefined>>();
	let waiting: string[] = [];
	const flush = async () => {
		const ids = waiting;
		waiting = [];
		try {
			const rows = await store.members(ids, viewer);
			for (const id of ids) known.get(id)?.resolve(rows.find((row) => row.id === id));
		} catch (err) {
			for (const id of ids) known.get(id)?.reject(err);
		}
	};
	return (id) => {
		const seen = known.get(id);
		if (seen !== undefined) return seen.promise;
		const row = Promise.withResolvers<MemberRow | undefined>();
		known.set(id, row);
		if (waiting.push(id) === 1) process.nextTick(() => setImmediate(flush));
		return row.promise;
	};
}

interface Context {
	load: (id: string) => Promise<MemberRow | undefined>;
}

/** The member with this id as the schema describes it, or null. */
async function member(id: string, context: Context) {
	const row = await context.load(id);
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
		const contextValue: Context = { load: batchFor(store, viewer) };
		return graphql({ schema, rootValue: root, contextValue, source: query, variableValues: variables });
	});
}
