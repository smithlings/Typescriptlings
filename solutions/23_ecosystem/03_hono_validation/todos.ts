// Hono handlers take a web-standard Request and return a Response, so a test
// can call app.request() with no server and no port. Its validator
// middleware runs before the handler and hands it a typed body; the handler
// never sees bad input:
//
//	app.post("/notes", validator("json", (value, c) => {
//		const out = Note(value);
//		return out instanceof type.errors ? c.json({ errors: out.summary }, 400) : out;
//	}), (c) => { const note = c.req.valid("json"); ... });
//
// Casting c.req.json() skips all of that: a cast is an unchecked promise.
//
// Validate the shape, and also refuse keys you did not ask for. arktype keeps
// undeclared keys by default, so a client could send { "admin": true } and
// any code that spreads the body would store it. "+": "reject" refuses them.
//
// TODO:
//  1. Validate the body with the validator middleware and the Body type,
//     answering 400 with the issues.
//  2. Read the typed body with c.req.valid("json").
import { type } from "arktype";
import { Hono } from "hono";
import { validator } from "hono/validator";

const Body = type({
	"+": "reject",
	title: "0 < string <= 100",
	"done?": "boolean",
});

export interface Todo {
	id: number;
	title: string;
	done: boolean;
}

export function todoApp(): Hono {
	const todos: Todo[] = [];
	return new Hono().post(
		"/todos",
		validator("json", (value, c) => {
			const out = Body(value);
			if (out instanceof type.errors) {
				return c.json({ errors: out.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, 400);
			}
			return out;
		}),
		(c) => {
			const body = c.req.valid("json");
			const todo = { ...body, id: todos.length + 1, done: body.done ?? false };
			todos.push(todo);
			return c.json(todo, 201);
		},
	);
}
