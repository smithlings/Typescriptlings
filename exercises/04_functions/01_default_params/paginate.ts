// I AM NOT DONE

// A parameter with a default can be left out, and TypeScript infers its type
// from the default. Without one, every caller repeats the common value, and
// the day it changes you edit them all.
//
//	function greet(name: string, greeting = "Hello") { ... }
//
// The default applies when the argument is undefined, so callers can pass
// undefined to mean "use the default".
//
// TODO:
//  1. Let callers leave out the page size; most want 10.
//
// Done when: `pageCount` uses 10 per page when no size is given, and the given
// size otherwise.
export function pageCount(total: number, perPage: number): number {
	return Math.ceil(total / perPage);
}
