// I AM NOT DONE

// When a caller needs to tell one failure from another, give that failure its
// own class. The caller checks with instanceof, never by matching the message
// text, which someone will reword. Set name so logs show the class:
//
//	export class NotFoundError extends Error {
//		override name = "NotFoundError";
//	}
//
// Add fields the caller needs (an id, a retry-after) instead of making them
// parse them out of the message. Make one class per thing callers branch on,
// not one per throw site.
//
// TODO:
//  1. Throw a NotFoundError carrying the id, and check for it with
//     instanceof in themeFor.
export class NotFoundError extends Error {
	override name = "NotFoundError";
	readonly id: string;

	constructor(id: string, options?: ErrorOptions) {
		super(`not found: ${id}`, options);
		this.id = id;
	}
}

const themes = new Map([["u1", "dark"]]);

export function findTheme(userId: string): string {
	const theme = themes.get(userId);
	if (theme === undefined) throw new Error(`no theme for ${userId}`);
	return theme;
}

/** A user with no saved theme gets "light"; any other error is not ours to hide. */
export function themeFor(userId: string): string {
	try {
		return findTheme(userId);
	} catch (err) {
		if (Error.isError(err) && err.message.startsWith("no theme")) return "light";
		throw err;
	}
}
