import assert from "node:assert/strict";
import { test } from "node:test";
import { ask } from "../_kit/graphql.ts";
import { createApp, type Row } from "./staff.ts";

/** Who is whose manager. Olga runs the company, and Carl is the chef of the kitchen. */
const MANAGERS: Record<string, string | null> = { ada: "dora", ben: "carl", carl: "olga", dora: "olga", emil: "carl", olga: null };
const SALARIES: Record<string, number> = { ada: 3100, ben: 2900, carl: 5200, dora: 4800, emil: 3300, olga: 9000 };

const VISIBLE: Record<string, string[]> = {
	ada: ["ada"],
	carl: ["ben", "carl", "emil"],
	dora: ["ada", "dora"],
	olga: ["ada", "ben", "carl", "dora", "emil", "olga"],
	nobody: [],
	"": [],
};

/** The company, with other salaries for some people. */
function company(changed: Record<string, number> = {}) {
	const rows = Object.entries(MANAGERS).map(([id, managerId]): Row => {
		const salary = changed[id] ?? SALARIES[id] ?? 0;
		return {
			id,
			name: id,
			managerId,
			salaries: [
				{ year: 2025, salary: salary - 100 },
				{ year: 2026, salary },
			],
		};
	});
	return createApp({ staff: async () => rows });
}

interface Employee {
	id: string;
	salary: number | null;
	raises: { year: number; salary: number }[] | null;
	manager: Employee | null;
	reports: Employee[];
}

async function answer(app: ReturnType<typeof company>, viewer: string, query: string): Promise<string> {
	const res = await ask(app, query, {}, viewer === "" ? {} : { "x-employee": viewer });
	return res.text();
}

async function dataFor(viewer: string, query: string): Promise<Record<string, unknown>> {
	const text = await answer(company(), viewer, query);
	const { data, errors } = JSON.parse(text);
	assert.equal(errors, undefined, `${viewer || "a visitor"} asked ${query} and got an error: ${text.slice(0, 300)}`);
	return data;
}

const SECRETS = "id salary raises { year salary }";
const QUERIES = [
	`{ employee(id: "carl") { ${SECRETS} } }`,
	`{ me { ${SECRETS} manager { ${SECRETS} manager { ${SECRETS} } } } }`,
	`{ employee(id: "olga") { reports { ${SECRETS} reports { ${SECRETS} manager { ${SECRETS} } } } } }`,
	`{ staff { ${SECRETS} } }`,
	"{ staff(highestFirst: true) { id } }",
	"{ staff(minSalary: 0) { id } }",
	"{ staff(minSalary: 5000) { id } }",
	"{ staff(minSalary: 3000, highestFirst: true) { id } }",
	"{ a: staff(minSalary: -1) { id } b: staff(minSalary: -5) { id } }",
];

test("an answer never depends on a salary that is not for the viewer", async () => {
	for (const [viewer, visible] of Object.entries(VISIBLE)) {
		for (const [hidden, salary] of Object.entries(SALARIES)) {
			if (visible.includes(hidden)) continue;
			for (const query of QUERIES) {
				for (const other of [150, salary + 2000, 99000]) {
					const [now, then] = [await answer(company(), viewer, query), await answer(company({ [hidden]: other }), viewer, query)];
					assert.ok(
						then === now,
						`${viewer || "a visitor"} asks ${query}, and the answer changes when ${hidden} earns ${other} and not ${salary}`,
					);
				}
			}
		}
	}
});

/** All employees in an answer, however deep. */
function everybody(part: unknown): Employee[] {
	if (Array.isArray(part)) return part.flatMap(everybody);
	if (typeof part !== "object" || part === null) return [];
	const inside = Object.values(part).flatMap(everybody);
	return "id" in part ? [part as Employee, ...inside] : inside;
}

test("what the viewer may see is there, on every way to it", async () => {
	for (const [viewer, visible] of Object.entries(VISIBLE)) {
		for (const query of QUERIES.filter((q) => q.includes(SECRETS))) {
			for (const { id, salary, raises } of everybody(await dataFor(viewer, query))) {
				const own = visible.includes(id);
				const expected = own ? SALARIES[id] : null;
				const who = `${viewer || "a visitor"} asked ${query}`;
				assert.equal(salary, expected, `${who}: the salary of ${id}`);
				assert.equal(raises === null ? null : raises.at(-1)?.salary, expected, `${who}: the raises of ${id}`);
			}
		}
	}
});

const idsFor = async (viewer: string, query: string): Promise<string[]> => everybody(await dataFor(viewer, query)).map(({ id }) => id);

test("the list of those who earn enough", async () => {
	assert.deepEqual(
		(await idsFor("carl", "{ staff(minSalary: 3000) { id } }")).sort(),
		["carl", "emil"],
		"carl sees the salaries of ben, emil and himself",
	);
	assert.deepEqual((await idsFor("olga", "{ staff(minSalary: 4800) { id } }")).sort(), ["carl", "dora", "olga"], "olga sees all salaries");
	assert.deepEqual((await idsFor("ada", "{ staff(minSalary: 0) { id } }")).sort(), ["ada"], "ada sees one salary");
	for (const least of [0, -5]) assert.deepEqual(await idsFor("", `{ staff(minSalary: ${least}) { id } }`), [], "a visitor sees no salary");
});

test("the list with the highest first", async () => {
	assert.deepEqual(await idsFor("olga", "{ staff(highestFirst: true) { id } }"), ["olga", "carl", "dora", "emil", "ada", "ben"]);
	const carl = await idsFor("carl", "{ staff(highestFirst: true) { id } }");
	assert.equal(carl.length, 6, "a list that is sorted still has everybody");
	assert.deepEqual(
		carl.filter((id) => ["ben", "carl", "emil"].includes(id)),
		["carl", "emil", "ben"],
		"carl sees these three salaries",
	);
	const dora = await idsFor("dora", "{ staff(highestFirst: true) { id } }");
	assert.deepEqual(
		dora.filter((id) => ["ada", "dora"].includes(id)),
		["dora", "ada"],
		"dora sees these two salaries, and people whom she does not see stand between them in the store",
	);
});

test("names and the shape of the company are for everybody", async () => {
	assert.deepEqual(await dataFor("", '{ employee(id: "carl") { name manager { name } reports { name } } me { name } }'), {
		employee: { name: "carl", manager: { name: "olga" }, reports: [{ name: "ben" }, { name: "emil" }] },
		me: null,
	});
	assert.equal((await idsFor("ada", "{ staff { id } }")).length, 6);
});
