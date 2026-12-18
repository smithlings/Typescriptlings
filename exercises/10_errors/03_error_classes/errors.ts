// I AM NOT DONE

// When a caller needs to tell one failure from another, give that failure its
// own class, with the fields the caller needs. Matching on the message text
// works until someone rewords the message, and then the fallback silently
// stops falling back.
//
//	if (err instanceof RateLimitedError) await sleep(err.retryAfterMs);
//
// Set name so logs show the class. Make one class per thing callers branch
// on, not one per throw site.
//
// Done when: `findTheme` throws a `NotFoundError` carrying the missing id in
// its id field, and `themeFor` falls back to "light" for exactly that error.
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
