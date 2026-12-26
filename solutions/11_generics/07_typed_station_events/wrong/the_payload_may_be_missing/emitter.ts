// Wrong: emit("delayed") compiles, and the display says "undefined minutes late"
// Caught by: a payload has to belong to its event
/** One pair of name and payload for each event, as a union. */
type Pair<Events> = { [Name in keyof Events]: [name: Name, payload?: Events[Name]] }[keyof Events];

export class Emitter<Events> {
	// In here the payload types are mixed. The two methods below keep them apart.
	readonly #listeners = new Map<keyof Events, ((payload: never) => void)[]>();

	on<Name extends keyof Events>(name: Name, listener: (payload: Events[Name]) => void): void {
		this.#listeners.getOrInsert(name, []).push(listener);
	}

	emit(...[name, payload]: Pair<Events>): void {
		for (const listener of this.#listeners.get(name) ?? []) listener(payload as never);
	}
}
