// Request data is untrusted until something checks it. Check it once, at
// the edge where it enters, and hand the rest of the program a typed value:
//
//	transport: unknown input -> parse -> typed value (or an error reply)
//	service:   typed values only; never sees raw input
//
// The smell is a service that takes unknown and checks fields itself. Every
// caller (HTTP, a CLI, a queue worker) then gets slightly different checks,
// and bad input turns into a 500 from deep inside instead of a 400. The type
// of the service's parameter is where the compiler can hold that line.
//
// Done when: `createTodo` answers 201 with a trimmed title and a real Date
// for a valid body, and 400 for every bad body without the bad input ever
// reaching `TodoService`, whose create no longer accepts raw request data.
import type { NewTodo, Todo, TodoService } from "./service.ts";

export type Response = { status: 201; body: Todo } | { status: 400; body: { error: string } };

/** Turns an untrusted request body into a NewTodo, or says what is wrong with it. */
export function parseNewTodo(body: unknown): { ok: true; value: NewTodo } | { ok: false; error: string } {
	if (typeof body !== "object" || body === null) return { ok: false, error: "body must be a JSON object" };
	const title = "title" in body ? body.title : undefined;
	if (typeof title !== "string" || title.trim() === "") return { ok: false, error: "title must be a non-empty string" };
	const raw = "dueDate" in body ? body.dueDate : undefined;
	if (raw === undefined) return { ok: true, value: { title: title.trim(), dueDate: undefined } };
	const dueDate = typeof raw === "string" ? new Date(raw) : undefined;
	if (dueDate === undefined || Number.isNaN(dueDate.getTime())) return { ok: false, error: "dueDate must be an ISO date" };
	return { ok: true, value: { title: title.trim(), dueDate } };
}

export function createTodo(service: TodoService, body: unknown): Response {
	const parsed = parseNewTodo(body);
	if (!parsed.ok) return { status: 400, body: { error: parsed.error } };
	return { status: 201, body: service.create(parsed.value) };
}
