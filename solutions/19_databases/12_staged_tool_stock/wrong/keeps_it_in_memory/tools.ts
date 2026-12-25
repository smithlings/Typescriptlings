// Wrong: the list is gone when the program is closed in the evening
// Caught by: stage 1: on the next morning everything is still there
import type { DatabaseSync } from "node:sqlite";

export class ToolStock {
	readonly #out = new Map<string, string | null>();

	constructor(_db: DatabaseSync) {}

	add(tool: string): void {
		if (this.#out.has(tool)) throw new Error(`there is a ${tool} already`);
		this.#out.set(tool, null);
	}

	lend(tool: string, person: string, _day: string): void {
		if (this.#out.get(tool) !== null) throw new Error(`${tool} is not on the shelf`);
		this.#out.set(tool, person);
	}

	bringBack(tool: string, _day: string): void {
		if (typeof this.#out.get(tool) !== "string") throw new Error(`${tool} is not out`);
		this.#out.set(tool, null);
	}

	onShelf(): string[] {
		return [...this.#out].filter(([, person]) => person === null).map(([tool]) => tool).sort();
	}
}
