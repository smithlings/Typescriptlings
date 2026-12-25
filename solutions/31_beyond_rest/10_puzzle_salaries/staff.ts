// A company has a page with its staff. A salary is for the person who gets it, and for
// everybody above that person: the manager, the manager's manager, and so on up. The
// server checks that when somebody opens the page of an employee.
//
// Last week it turned out that a cook knew what the chef earns, to the euro. The log
// has only queries that the schema allows, and the door was never broken. The company
// wants to keep the schema, because the page and an app use all of it.
//
// Done when: `createApp` tells nobody a salary that is not for them:
//  - Take two companies that differ only in salaries that the viewer may not see. Every
//    query gets the same answer in both. That goes for everything that can be asked.
//  - The `salary` and the `raises` of a `Row` that the viewer may not see are null,
//    without an error.
//  - With `minSalary`, the staff are those of whom the viewer may see that they earn
//    that much. With `highestFirst`, the salaries that the viewer sees go down.
//  - What the viewer may see is there, on every way to it. The viewer is in the header
//    `x-employee`; without one, or with an unknown one, nobody's salary is visible.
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
		reports: () => rows.filter((other) => other.managerId === row.id).map(show),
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
