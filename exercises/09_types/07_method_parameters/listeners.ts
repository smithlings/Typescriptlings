// I AM NOT DONE

// If a function handles only some events, you must not use it where any event
// can arrive. Whether TypeScript says so depends on how the member was written:
//
//	interface Saver {
//		save(shape: Shape): void; // a method: a function for circles only is fine
//		load: (shape: Shape) => void; // a property: it has to take every shape
//	}
//
// Methods are checked less strictly on purpose. Otherwise an Array<Dog> would not
// fit where an Array<Animal> is expected, because of methods such as `push`. The
// two notations mean the same to a caller.
//
// This wall of parcel lockers tells people what happens. Customers get messages
// about a code that is "undefined", and nothing here fails to compile.
//
// Done when: `announce` returns the messages for a `LockerEvent`:
//  - Each listener speaks only about the events it is for. Its texts stay.
//  - A `Listener` that cannot take every event does not compile. One that needs
//    only the `box` still does.
export type LockerEvent =
	{ kind: "stored"; box: number; code: string } | { kind: "collected"; box: number } | { kind: "jammed"; box: number; reason: string };

export interface Listener {
	/** The message for an event, or undefined when there is nothing to say. */
	notify(event: LockerEvent): string | undefined;
}

// Extract keeps the members of a union that fit the second type.
type Stored = Extract<LockerEvent, { kind: "stored" }>;
type Jammed = Extract<LockerEvent, { kind: "jammed" }>;

/** A text message to the customer whose parcel has come. */
const customer: Listener = {
	notify: (event: Stored) => `your parcel is in box ${event.box}, the code is ${event.code}`,
};

/** A mail to the person who repairs the lockers. */
const caretaker: Listener = {
	notify: (event: Jammed) => `box ${event.box} does not open: ${event.reason}`,
};

/** The screen at the wall. */
const display: Listener = {
	notify: ({ box }: { box: number }) => `look at box ${box}`,
};

const listeners: readonly Listener[] = [customer, caretaker, display];

/** What to send and show for an event, in the order of the listeners. */
export function announce(event: LockerEvent): string[] {
	return listeners.map((listener) => listener.notify(event)).filter((text) => text !== undefined);
}
