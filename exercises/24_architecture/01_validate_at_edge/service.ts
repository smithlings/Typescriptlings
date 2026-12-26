export interface NewTodo {
	title: string;
	dueDate: Date | undefined;
}

export interface Todo extends NewTodo {
	id: number;
}

export class TodoService {
	readonly #todos: Todo[] = [];

	create(input: unknown): Todo {
		const { title, dueDate } = input as { title: string; dueDate?: string };
		if (!title) throw new Error("title is required");
		const todo = { id: this.#todos.length + 1, title, dueDate: dueDate === undefined ? undefined : new Date(dueDate) };
		this.#todos.push(todo);
		return todo;
	}

	count(): number {
		return this.#todos.length;
	}
}
