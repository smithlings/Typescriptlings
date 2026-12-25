// A GraphQL server in a few lines. The exercises of this chapter put it in front of
// their own answer function. It has one address, POST /graphql, for every question.
import type { ExecutionResult } from "graphql";
import { Hono } from "hono";

export interface Question {
	query: string;
	variables: Record<string, unknown>;
	/** The headers of the request, such as the one that says who is asking. */
	headers: Headers;
}

type Answer = (question: Question) => Promise<ExecutionResult>;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export function graphqlApp(answer: Answer): Hono {
	const app = new Hono();
	app.post("/graphql", async (c) => {
		const body: unknown = await c.req.json().catch(() => undefined);
		if (!isRecord(body) || typeof body.query !== "string") return c.json({ errors: [{ message: "the body needs a query" }] }, 400);
		const variables = isRecord(body.variables) ? body.variables : {};
		const result = await answer({ query: body.query, variables, headers: c.req.raw.headers });
		// Without data nothing ran, because the query itself was refused. Otherwise it is a 200, even with errors.
		return c.json(result, result.data === undefined ? 400 : 200);
	});
	return app;
}

/** Sends a question as a client does. */
export async function ask(app: Hono, query: string, variables = {}, headers: Record<string, string> = {}): Promise<Response> {
	return app.request("/graphql", {
		method: "POST",
		headers: { "content-type": "application/json", ...headers },
		body: JSON.stringify({ query, variables }),
	});
}
