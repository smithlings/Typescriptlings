// I AM NOT DONE

// In a method, `this` is the object the method was called on, decided at the
// call, not where the method was written. Methods get passed around all the
// time: as callbacks, event handlers, arguments to map.
//
// An arrow function has no `this` of its own; it uses the one around it. A field
// can hold one, and its `this` is then always the object with that field:
//
//	class Room { degrees = 20; isWarm = () => this.degrees > 25; }
//
// TODO:
//  1. Make increment safe to hand to dispatch.
//
// Done when: `dispatch(button.increment, 3)` leaves a `LikeButton` with 3
// likes.
/** `new LikeButton()` makes an object with what stands between these braces. */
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
