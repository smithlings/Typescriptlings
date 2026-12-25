// The displays of a railway station listen to events. The class knows which
// payload belongs to which name, but it does not say so to anybody:
//
//	type Station = { delayed: { train: string; minutes: number }; cancelled: { train: string } };
//	const board = new Emitter<Station>();
//	board.on("delayed", (event) => show(event.minutes)); // does not compile
//	board.emit("delayed", { train: "RE 5" }); // compiles: "RE 5 is undefined minutes late"
//
// Some names are only known when the program runs. The staff write them into a
// config file, so a variable can hold any of the names.
//
// A type can go through the keys of another one. With `Station`, this makes
// `{ delayed: boolean; cancelled: boolean }`:
//
//	type Muted<Events> = { [Name in keyof Events]: boolean };
//
// Done when: on an `Emitter` of any events, a listener gets the payload of its own
// event, and emit() compiles only if the payload surely belongs to the name, also
// when the name is a variable. An emit() without a payload does not compile.
/** One pair of name and payload for each event, as a union. */
type Pair<Events> = { [Name in keyof Events]: [name: Name, payload: Events[Name]] }[keyof Events];

export class Emitter<Events> {
	// In here the payload types are mixed. The two methods below keep them apart.
	readonly #listeners = new Map<keyof Events, ((payload: never) => void)[]>();

	on<Name extends keyof Events>(name: Name, listener: (payload: Events[Name]) => void): void {
		// The list for this name. If there is none yet, it puts [] there first.
		this.#listeners.getOrInsert(name, []).push(listener);
	}

	emit(...[name, payload]: Pair<Events>): void {
		for (const listener of this.#listeners.get(name) ?? []) listener(payload as never);
	}
}
