// Wrong: the payload has a question mark, so emit("delayed") compiles
// Caught by: a payload has to belong to its event
type Pair<Events> = { [Name in keyof Events]-?: [name: Name, payload?: Events[Name]] }[keyof Events];
export class Emitter<Events> {
	readonly #listeners = new Map<keyof Events, ((payload: never) => void)[]>();
	on<Name extends keyof Events>(name: Name, listener: (payload: Events[Name]) => void): void {
		this.#listeners.getOrInsert(name, []).push(listener);
	}
	emit(...[name, payload]: Pair<Events>): void {
		for (const listener of this.#listeners.get(name) ?? []) listener(payload as never);
	}
}
