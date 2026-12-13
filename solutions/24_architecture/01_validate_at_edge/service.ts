export interface NewTodo {
	title: string;
	dueDate: Date | undefined;
}

export interface Todo extends NewTodo {
	id: number;
}

export class TodoService {
	readonly #todos: Todo[] = [];

	create(input: NewTodo): Todo {
		const todo = { id: this.#todos.length + 1, ...input };
		this.#todos.push(todo);
		return todo;
	}

	count(): number {
		return this.#todos.length;
	}
}
