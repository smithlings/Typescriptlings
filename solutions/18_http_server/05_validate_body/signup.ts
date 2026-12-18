// A request body is outside data (08_json). A cast such as
// `(await c.req.json()) as Signup` checks nothing, so a body of ["ada"]
// reaches the service, which fails somewhere inside or stores garbage. Check
// it at the edge, before any service sees it, and answer a bad one with 400
// and a reason. Hono's validator middleware runs a check and hands the
// handler the value it returns:
//
//	app.get("/search", validator("query", (value, c) => ...), (c) => {
//		const query = c.req.valid("query");
//	});
//
// Chapters 21 and 22 replace the hand-written check with a schema.
//
// Done when: `signupApp` registers a valid `Signup` and answers 201, and
// answers any invalid body with 400 and an error string before the service
// runs.
import { Hono } from "hono";
import { validator } from "hono/validator";

export interface Signup {
	email: string;
	plan: "free" | "team";
}

function parseSignup(value: unknown): Signup | string {
	if (typeof value !== "object" || value === null) return "body must be a JSON object";
	if (!("email" in value) || typeof value.email !== "string" || !value.email.includes("@")) return "email must be an address";
	if (!("plan" in value) || (value.plan !== "free" && value.plan !== "team")) return 'plan must be "free" or "team"';
	return { email: value.email, plan: value.plan };
}

export function signupApp(register: (s: Signup) => string): Hono {
	const app = new Hono();
	app.post(
		"/signup",
		validator("json", (value, c) => {
			const parsed = parseSignup(value);
			if (typeof parsed === "string") return c.json({ error: parsed }, 400);
			return parsed;
		}),
		(c) => c.json({ id: register(c.req.valid("json")) }, 201),
	);
	return app;
}
