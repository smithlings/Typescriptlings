// Wrong: falls back to light for every error
// Caught by: any other error reaches the caller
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
	if (theme === undefined) throw new NotFoundError(userId);
	return theme;
}

/** A user with no saved theme gets "light"; any other error is not ours to hide. */
export function themeFor(userId: string): string {
	try {
		return findTheme(userId);
	} catch {
		return "light";
	}
}
