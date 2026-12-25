import Type from "typebox";

/** One thing that a client can ask for. The server and its description both come from a list of these. */
export interface Route<Body extends Type.TSchema = Type.TSchema, Answer extends Type.TSchema = Type.TSchema> {
	method: "get" | "post";
	/**
	 * A fixed path. One with a parameter, such as "/repairs/:id", is not supported here: OpenAPI
	 * writes it "/repairs/{id}" and describes the parameter.
	 */
	path: string;
	summary: string;
	/** Missing if the route takes no body. */
	body?: Body;
	answer: Answer;
	handle(body: Type.Static<Body>): Type.Static<Answer>;
}

/** Gives `handle` the types of the two schemas. */
export function defineRoute<const Body extends Type.TSchema, const Answer extends Type.TSchema>(route: Route<Body, Answer>): Route {
	return route;
}

const Signup = Type.Object(
	{
		item: Type.String({ minLength: 1 }),
		day: Type.Enum(["wednesday", "saturday"]),
		minutes: Type.Integer({ minimum: 5, maximum: 30 }),
	},
	{ additionalProperties: false },
);
type Signup = Type.Static<typeof Signup>;

/** The routes of the repair cafe, with an empty list of signups. */
export function cafeRoutes(): Route[] {
	const signups: Signup[] = [];
	return [
		defineRoute({
			method: "post",
			path: "/signups",
			summary: "Sign up a broken thing",
			body: Signup,
			answer: Type.Object({ place: Type.Integer() }),
			handle: (signup) => ({ place: signups.push(signup) }),
		}),
		defineRoute({
			method: "get",
			path: "/signups",
			summary: "All broken things, the first one first",
			answer: Type.Array(Signup),
			handle: () => signups,
		}),
		defineRoute({
			method: "post",
			path: "/helpers",
			summary: "Offer to help",
			body: Type.Object({ name: Type.String({ minLength: 1 }), skill: Type.Enum(["wood", "textiles", "electronics"]) }),
			answer: Type.Object({ welcome: Type.String() }),
			handle: ({ name }) => ({ welcome: name }),
		}),
		defineRoute({
			method: "post",
			path: "/bell",
			summary: "Ring for a helper",
			answer: Type.Object({ coming: Type.Boolean() }),
			handle: () => ({ coming: true }),
		}),
	];
}
