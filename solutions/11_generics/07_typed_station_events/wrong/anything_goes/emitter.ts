// Wrong: every listener and every payload is accepted, whatever the event
// Caught by: a payload has to belong to its event
export class Emitter<Events> {
	// In here the payload types are mixed. The two methods below keep them apart.
	readonly #listeners = new Map<keyof Events, ((payload: never) => void)[]>();

	on(name: keyof Events, listener: (payload: never) => void): void {
		this.#listeners.getOrInsert(name, []).push(listener);
	}

	emit(name: keyof Events, payload: unknown): void {
		for (const listener of this.#listeners.get(name) ?? []) listener(payload as never);
	}
}
