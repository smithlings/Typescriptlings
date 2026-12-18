import type { Context } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";

const cookieName = "session";

/** Server-side sessions: the cookie holds a signed random ID, the map holds the user. */
export class Sessions {
	readonly #secret: string;
	readonly #users = new Map<string, string>();

	constructor(secret: string) {
		this.#secret = secret;
	}

	async start(c: Context, user: string): Promise<void> {
		const id = crypto.randomUUID();
		this.#users.set(id, user);
		await setSignedCookie(c, cookieName, id, this.#secret, {
			httpOnly: true,
			secure: true,
			sameSite: "Lax",
			path: "/",
		});
	}

	async user(c: Context): Promise<string | undefined> {
		const id = await getSignedCookie(c, this.#secret, cookieName);
		return typeof id === "string" ? this.#users.get(id) : undefined;
	}

	async end(c: Context): Promise<void> {
		const id = await getSignedCookie(c, this.#secret, cookieName);
		if (typeof id === "string") this.#users.delete(id);
		deleteCookie(c, cookieName, { path: "/" });
	}
}
