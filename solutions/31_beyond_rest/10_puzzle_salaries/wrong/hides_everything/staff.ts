// Wrong: takes the salary out of all lists, also for those who may see it
// Caught by: what the viewer may see is there, on every way to it
import { buildSchema, graphql } from "graphql";
import type { Hono } from "hono";
import { graphqlApp } from "../_kit/graphql.ts";

export interface Row {
	id: string;
	name: string;
	managerId: string | null;
	/** The salary of each year. The last one is the salary of today. */
	salaries: { year: number; salary: number }[];
}

export interface Store {
	/** All employees, in the order of their names. */
	staff(): Promise<Row[]>;
}

const schema = buildSchema(`
	type Query {
		me: Employee
		employee(id: ID!): Employee
		staff(minSalary: Int, highestFirst: Boolean): [Employee!]!
	}

	type Employee {
		id: ID!
		name: String!
		salary: Int
		raises: [Raise!]
		manager: Employee
		reports: [Employee!]!
	}

	type Raise {
		year: Int!
		salary: Int!
	}
`);

const today = (row: Row): number => row.salaries.at(-1)?.salary ?? 0;

/** All that one viewer can see of the company. */
function companyFor(viewer: string, rows: readonly Row[]) {
	const byId = new Map(rows.map((row) => [row.id, row]));

	const maySee = (row: Row): boolean => {
		for (let at: Row | undefined = row; at !== undefined; at = byId.get(at.managerId ?? "")) {
			if (at.id === viewer) return true;
		}
		return false;
	};

	/** The only way to a salary. Everything below asks here. */
	const salaryOf = (row: Row): number | null => (maySee(row) ? today(row) : null);

	const show = (row: Row) => ({
		id: row.id,
		name: row.name,
		salary: salaryOf(row),
		raises: maySee(row) ? row.salaries : null,
		manager: () => find(row.managerId ?? ""),
		reports: () => rows.filter((other) => other.managerId === row.id).map((other) => ({ ...show(other), salary: null, raises: null })),
	});

	const find = (id: string): ReturnType<typeof show> | null => {
		const row = byId.get(id);
		return row === undefined ? null : show(row);
	};

	return {
		me: () => find(viewer),
		employee: ({ id }: { id: string }) => find(id),
		staff({ minSalary, highestFirst }: { minSalary?: number | null; highestFirst?: boolean | null }) {
			const known = (row: Row): number => salaryOf(row) ?? -1;
			let found = [...rows];
			if (typeof minSalary === "number") found = found.filter((row) => maySee(row) && known(row) >= minSalary);
			if (highestFirst) found.sort((a, b) => known(b) - known(a));
			return found.map(show);
		},
	};
}

export function createApp(store: Store): Hono {
	return graphqlApp(async ({ query, variables, headers }) => {
		const rootValue = companyFor(headers.get("x-employee") ?? "", await store.staff());
		return graphql({ schema, rootValue, source: query, variableValues: variables });
	});
}
