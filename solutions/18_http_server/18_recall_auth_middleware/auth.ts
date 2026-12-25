// Authentication for an API. Middleware on /api/* reads the bearer token,
// asks a verifier who it belongs to, and stores the user id for the
// handlers: c.set keeps a value for this one request, c.get reads it, and
// `Variables` is its type. A token the verifier refuses is answered with 401
// and the verifier's reason, so a client can tell an expired token from a
// revoked one. The verifier comes from a third-party identity library.
// Support reports that some refused clients get a 401 with an empty body. An
// idea from an earlier chapter is wrong in this code.
//
// Done when: `authApp` lets a request with a valid token through to its
// handler, and answers every refused token with 401 and the reason as a
// string, for every way the `Verify` function refuses one.
import { Hono } from "hono";

/** Resolves with the user id for a token, or throws why the token is bad. */
export type Verify = (token: string) => Promise<string>;

export function authApp(verify: Verify): Hono<{ Variables: { userId: string } }> {
	const app = new Hono<{ Variables: { userId: string } }>();

	app.use("/api/*", async (c, next) => {
		const header = c.req.header("authorization") ?? "";
		if (!header.startsWith("Bearer ")) return c.json({ error: "missing bearer token" }, 401);
		try {
			c.set("userId", await verify(header.slice("Bearer ".length)));
		} catch (err) {
			return c.json({ error: Error.isError(err) ? err.message : String(err) }, 401);
		}
		return next();
	});

	app.get("/api/me", (c) => c.json({ id: c.get("userId") }));
	return app;
}
