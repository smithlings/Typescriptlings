// I AM NOT DONE

// In a method, `this` is whatever object the method was called on. Pass the
// method somewhere as a bare function (a callback, an event handler) and it
// is called on nothing, so `this` is undefined.
//
// Arrow functions do not have their own `this`; they use the one around them.
// A class field holding an arrow function is bound to its instance for good:
//
//	class Clicker { count = 0; onClick = () => { this.count++; }; }
//
// TODO:
//  1. Make increment safe to pass around as a callback.
export class LikeButton {
	likes = 0;

	increment(): void {
		this.likes++;
	}
}

/** Calls the handler once per event, the way an event emitter would. */
export function dispatch(handler: () => void, events: number): void {
	for (let i = 0; i < events; i++) handler();
}
