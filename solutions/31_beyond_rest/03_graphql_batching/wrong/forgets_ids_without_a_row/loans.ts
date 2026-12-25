// Wrong: settles only the promises that got a row, and the answer never comes
// Caught by: a borrower who has left the library is null, and the others stay in place
import { setImmediate as othersHaveAsked } from "node:timers/promises";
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

/** Collects the ids that the resolvers of one request need, and fetches them together. */
class MemberBatch {
	readonly #store: Store;
	readonly #viewer: string;
	#next: Map<string, PromiseWithResolvers<MemberRow | undefined>> | undefined;

	constructor(store: Store, viewer: string) {
		this.#store = store;
		this.#viewer = viewer;
	}

	load(id: string): Promise<MemberRow | undefined> {
		if (this.#next === undefined) {
			this.#next = new Map();
			void this.#fetch(this.#next);
		}
		const waiting = this.#next.get(id) ?? Promise.withResolvers<MemberRow | undefined>();
		this.#next.set(id, waiting);
		return waiting.promise;
	}

	async #fetch(waiting: Map<string, PromiseWithResolvers<MemberRow | undefined>>): Promise<void> {
		await othersHaveAsked();
		this.#next = undefined;
		try {
			for (const row of await this.#store.members([...waiting.keys()], this.#viewer)) waiting.get(row.id)?.resolve(row);
		} catch (err) {
			for (const { reject } of waiting.values()) reject(err);
		}
	}
}

interface Context {
	members: MemberBatch;
}

/** The member with this id as the schema describes it, or null. */
async function member(id: string, context: Context) {
	const row = await context.members.load(id);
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
		const contextValue: Context = { members: new MemberBatch(store, viewer) };
		return graphql({ schema, rootValue: root, contextValue, source: query, variableValues: variables });
	});
}
