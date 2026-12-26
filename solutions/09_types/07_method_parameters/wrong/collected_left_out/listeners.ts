// Wrong: describes a listener that takes no collected parcels, and works around that in announce
// Caught by: the compiler accepts only listeners that take every event
export type LockerEvent =
	{ kind: "stored"; box: number; code: string } | { kind: "collected"; box: number } | { kind: "jammed"; box: number; reason: string };

export interface Listener {
	/** The message for an event, or undefined when there is nothing to say. */
	notify: (event: Exclude<LockerEvent, { kind: "collected" }>) => string | undefined;
}

/** A text message to the customer whose parcel has come. */
const customer: Listener = {
	notify: (event) => (event.kind === "stored" ? `your parcel is in box ${event.box}, the code is ${event.code}` : undefined),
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
	if (event.kind === "collected") return [`look at box ${event.box}`];
	return listeners.map((listener) => listener.notify(event)).filter((text) => text !== undefined);
}
