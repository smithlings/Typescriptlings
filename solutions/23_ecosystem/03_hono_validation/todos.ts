// Hono handlers take a web-standard Request and return a Response, so a test
// can call app.request() with no server and no port. Middleware runs before
// the handler, and a validator middleware hands the handler a typed value it
// has already checked:
//
//	app.get("/search", validator("query", (value, c) => check(value) ?? c.text("bad", 400)), (c) => {
//		const q = c.req.valid("query");
//	});
//
// A cast on c.req.json() is an unchecked promise: the type says title is a
// string, and nothing made it so. arktype keeps undeclared keys by default;
// the Body schema here already refuses them.
//
// Done when: `todoApp` creates a todo for a valid body, and answers 400 with
// `{ errors: [{ path: "title", message: "..." }] }` for a bad title or an
// undeclared key such as admin, which is never stored. There is one entry for
// every problem, with the path joined into a text.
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
