// Wrong: pushes the todo before the body is checked
// Caught by: a refused todo leaves nothing behind
import { type } from "arktype";
import { Hono } from "hono";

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
		async (c) => {
			const value = (await c.req.json()) as { title: string; done?: boolean };
			const todo = { ...value, id: todos.length + 1, done: value.done ?? false };
			todos.push(todo);
			const out = Body(value);
			if (out instanceof type.errors) {
				return c.json({ errors: out.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, 400);
			}
			return c.json(todo, 201);
		},
	);
}
