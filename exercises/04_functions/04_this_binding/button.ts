// I AM NOT DONE

// In a method, `this` is the object the method was called on, decided at the
// call, not where the method was written. Methods get passed around all the
// time: as callbacks, event handlers, arguments to map.
//
// Arrow functions have no `this` of their own; they use the one around them:
//
//	class Basket { n = 0; addAll(xs: number[]) { xs.forEach((x) => { this.n += x; }); } }
//
// TODO:
//  1. Make increment safe to hand to dispatch.
//
// Done when: `dispatch(button.increment, 3)` leaves a `LikeButton` with 3
// likes.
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
