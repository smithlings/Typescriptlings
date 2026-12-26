// Wrong: for a variable that holds any name, the payload of any event is accepted
// Caught by: a name from the config file does not go with just any payload
export class Emitter<Events> {
	// In here the payload types are mixed. The two methods below keep them apart.
	readonly #listeners = new Map<keyof Events, ((payload: never) => void)[]>();

	on<Name extends keyof Events>(name: Name, listener: (payload: Events[Name]) => void): void {
		this.#listeners.getOrInsert(name, []).push(listener);
	}

	emit<Name extends keyof Events>(name: Name, payload: Events[Name]): void {
		for (const listener of this.#listeners.get(name) ?? []) listener(payload as never);
	}
}
