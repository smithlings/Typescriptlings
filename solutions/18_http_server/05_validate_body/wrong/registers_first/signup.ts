// Wrong: the service registers the body before it is checked
// Caught by: invalid bodies are answered with 400 and a reason, before the service runs
import { Hono } from "hono";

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
		async (c) => {
			const body: unknown = await c.req.json();
			const id = register(body as Signup);
			const parsed = parseSignup(body);
			if (typeof parsed === "string") return c.json({ error: parsed }, 400);
			return c.json({ id }, 201);
		},
	);
	return app;
}
