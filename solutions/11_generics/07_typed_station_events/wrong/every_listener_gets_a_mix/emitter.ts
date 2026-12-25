// Wrong: a listener still has to find out itself which event it got
// Caught by: a listener gets the payload of its own event
export class Emitter<Events> {
	// In here the payload types are mixed. The two methods below keep them apart.
	readonly #listeners = new Map<keyof Events, ((payload: never) => void)[]>();

	on(name: keyof Events, listener: (payload: Partial<Events[keyof Events]>) => void): void {
		this.#listeners.getOrInsert(name, []).push(listener);
	}

	emit(...[name, payload]: { [Name in keyof Events]: [name: Name, payload: Events[Name]] }[keyof Events]): void {
		for (const listener of this.#listeners.get(name) ?? []) listener(payload as never);
	}
}
