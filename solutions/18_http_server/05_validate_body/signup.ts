// A request body is outside data (08_json). Check it at the edge, before any
// service sees it, and answer a bad one with 400 and a reason. Hono's
// validator middleware runs your check and hands the handler a typed value:
//
//	app.post("/x", validator("json", (value, c) => {
//		if (!isThing(value)) return c.json({ error: "..." }, 400);
//		return value;            // what c.req.valid("json") returns
//	}), (c) => { const body = c.req.valid("json"); ... });
//
// Chapters 21 and 22 replace the hand-written check with a schema.
//
// TODO:
//  1. Validate the body with validator("json", ...) and read it with
//     c.req.valid("json") instead of casting c.req.json().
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
