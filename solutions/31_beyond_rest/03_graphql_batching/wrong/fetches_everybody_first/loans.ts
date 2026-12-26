// Wrong: loads the borrowers with the loans, also for a query that wants only titles
// Caught by: a query without members asks for none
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
	rows: Map<string, MemberRow>;
}

/** The member with this id as the schema describes it, or null. */
async function member(id: string, context: Context) {
	const row = context.rows.get(id);
	if (row === undefined) return null;
	const { name, phone, sponsorId } = row;
	return { name, phone, sponsor: (_args: unknown, ctx: Context) => (sponsorId === null ? null : member(sponsorId, ctx)) };
}

export function createApp(store: Store): Hono {
	const root = {
		loans: async (_args: unknown, ctx: Context) => {
			const loans = await store.loans();
			const rows = await store.members([...new Set(loans.map((loan) => loan.memberId))], ctx.viewer);
			const sponsors = await store.members([...new Set(rows.flatMap((row) => row.sponsorId ?? []))], ctx.viewer);
			for (const row of [...sponsors, ...rows]) ctx.rows.set(row.id, row);
			return loans.map(({ title, memberId }) => ({ title, borrower: (_args: unknown, ctx: Context) => member(memberId, ctx) }));
		},
	};
	return graphqlApp(({ query, variables, headers }) => {
		// This header stands for a real login. Chapter 26 shows one.
		const viewer = headers.get("x-member") ?? "";
		const contextValue: Context = { store, viewer, rows: new Map() };
		return graphql({ schema, rootValue: root, contextValue, source: query, variableValues: variables });
	});
}
