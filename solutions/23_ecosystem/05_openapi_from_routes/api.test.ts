import assert from "node:assert/strict";
import { test } from "node:test";
import Type from "typebox";
import { assertCallers } from "../../../runner/types.ts";
import { cafeApi } from "./api.ts";
import { cafeRoutes, defineRoute, type Route } from "./routes.ts";

/** Reads a value deep inside the document, or undefined if a step is missing. */
function at(value: unknown, ...steps: string[]): unknown {
	return steps.reduce<unknown>((part, step) => (typeof part === "object" && part !== null ? Reflect.get(part, step) : undefined), value);
}

const documentOf = async (routes: Route[]): Promise<unknown> => (await cafeApi(routes).request("/openapi.json")).json();
const bodySchema = ["requestBody", "content", "application/json", "schema"];
const answerSchema = ["responses", "200", "content", "application/json", "schema"];

/** What a client sees of a schema. */
const printed = (schema: unknown): unknown => JSON.parse(JSON.stringify(schema));

async function post(routes: Route[], path: string, body: unknown): Promise<number> {
	const res = await cafeApi(routes).request(path, {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(body),
	});
	return res.status;
}

test("the document has the rule that the server uses", async () => {
	const entry = at(await documentOf(cafeRoutes()), "paths", "/signups", "post");
	assert.ok(entry, "the document says nothing about post /signups");
	const most = at(entry, ...bodySchema, "properties", "minutes", "maximum");
	const status = await post(cafeRoutes(), "/signups", { item: "lamp", day: "saturday", minutes: 45 });
	assert.equal(status, 400);
	assert.equal(most, 30, `the document allows ${most} minutes, and the server answers 45 minutes with a ${status}`);
});

test("every route is in the document, with its summary and its schemas", async () => {
	const routes = cafeRoutes();
	const document = await documentOf(routes);
	for (const route of routes) {
		const name = `${route.method} ${route.path}`;
		const entry = at(document, "paths", route.path, route.method);
		assert.ok(entry, `the document says nothing about ${name}`);
		assert.equal(at(entry, "summary"), route.summary, `the summary of ${name}`);
		assert.deepEqual(at(entry, ...answerSchema), printed(route.answer), `the schema of the answer of ${name}`);
		const why = at(entry, "responses", "200", "description");
		assert.ok(typeof why === "string", `${name}: OpenAPI asks for a description of the response "200"`);
		if (!route.body) continue;
		assert.deepEqual(at(entry, ...bodySchema), printed(route.body), `the schema of the body of ${name}`);
		assert.equal(at(entry, "requestBody", "required"), true, `${name} needs its body, and requestBody.required says so`);
		assert.ok(typeof at(entry, "responses", "400", "description") === "string", `${name} can answer 400, and the document does not say so`);
	}
});

test("a route without a body does not ask for one", async () => {
	const document = await documentOf(cafeRoutes());
	for (const [method, path] of [
		["get", "/signups"],
		["post", "/bell"],
	] as const) {
		const entry = at(document, "paths", path, method);
		assert.ok(entry, `the document says nothing about ${method} ${path}`);
		assert.equal(at(entry, "requestBody"), undefined, `a client would send a body with ${method} ${path}`);
		assert.equal(at(entry, "responses", "400"), undefined, `${method} ${path} has no body that could break a rule`);
	}
});

test("the routes still work", async () => {
	const app = cafeApi(cafeRoutes());
	const lamp = { item: "lamp", day: "saturday", minutes: 20 };
	const send = async (method: string, path: string, body?: unknown) => {
		const headers = { "content-type": "application/json" };
		const res = await app.request(path, body === undefined ? { method } : { method, headers, body: JSON.stringify(body) });
		return { status: res.status, answer: await res.json() };
	};
	assert.deepEqual(await send("POST", "/signups", lamp), { status: 200, answer: { place: 1 } }, "post /signups");
	assert.deepEqual(await send("GET", "/signups"), { status: 200, answer: [lamp] }, "get /signups");
	assert.deepEqual(
		await send("POST", "/helpers", { name: "Ida", skill: "wood" }),
		{ status: 200, answer: { welcome: "Ida" } },
		"post /helpers",
	);
	assert.deepEqual(await send("POST", "/bell"), { status: 200, answer: { coming: true } }, "post /bell");
});

test("the document says which version of OpenAPI it is and what it describes", async () => {
	const document = await documentOf([]);
	assert.equal(at(document, "openapi"), "3.1.0");
	assert.deepEqual(at(document, "info"), { title: "Repair cafe", version: "1.0.0" });
	assert.deepEqual(at(document, "paths"), {}, "there are no routes in the list, but some in the document");
});

test("one more day in the schema changes the server and the document together", async () => {
	const open = (...days: string[]) => [
		defineRoute({
			method: "post",
			path: "/visits",
			summary: "Come by",
			body: Type.Object({ day: Type.Enum(days) }),
			answer: Type.Object({ day: Type.String() }),
			handle: ({ day }) => ({ day }),
		}),
	];
	const days = async (routes: Route[]) =>
		at(await documentOf(routes), "paths", "/visits", "post", ...bodySchema, "properties", "day", "enum");

	assert.equal(await post(open("saturday"), "/visits", { day: "sunday" }), 400);
	assert.deepEqual(await days(open("saturday")), ["saturday"]);

	assert.equal(await post(open("saturday", "sunday"), "/visits", { day: "sunday" }), 200);
	assert.deepEqual(
		await days(open("saturday", "sunday")),
		["saturday", "sunday"],
		"the server takes a sunday now, and the document does not say so",
	);
});

const visit = (days: string, code: string) => `import Type from "typebox";
import { defineRoute } from "./routes.ts";
const greeting = { saturday: "Coffee is ready" };
export default defineRoute({
	method: "post", path: "/visits", summary: "Come by",
	body: Type.Object({ day: Type.Enum(${days}) }), answer: Type.String(),
	handle: ${code},
});`;

test("and it changes the type, so the compiler shows the code that knows nothing of the new day", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: visit('["saturday"]', "({ day }) => greeting[day]") },
		{ refuses: visit('["saturday", "sunday"]', "({ day }) => greeting[day]"), at: "greeting[day]", says: ["sunday"] },
	]));
