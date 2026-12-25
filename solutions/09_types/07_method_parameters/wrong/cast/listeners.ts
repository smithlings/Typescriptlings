// Wrong: makes the compiler quiet with a cast, and the customer still gets "undefined"
// Caught by: a jammed box is announced to the caretaker
export type LockerEvent =
	| { kind: "stored"; box: number; code: string }
	| { kind: "collected"; box: number }
	| { kind: "jammed"; box: number; reason: string };

export interface Listener {
	/** The message for an event, or undefined when there is nothing to say. */
	notify: (event: LockerEvent) => string | undefined;
}

type Stored = Extract<LockerEvent, { kind: "stored" }>;

/** A text message to the customer whose parcel has come. */
const customer: Listener = {
	notify: (event) => `your parcel is in box ${event.box}, the code is ${(event as Stored).code}`,
};

/** A mail to the person who repairs the lockers. */
const caretaker: Listener = {
	notify: (event) => (event.kind === "jammed" ? `box ${event.box} does not open: ${event.reason}` : undefined),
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
