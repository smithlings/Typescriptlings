// Environment variables, query strings and form fields are always strings.
// "8080" is not a port until something turns it into the number 8080 and
// checks the range. arktype does both in the definition with a morph: a
// keyword ending in .parse converts, and .to() checks the result.
//
//	const parseLimit = type("string.integer.parse").to("1 <= number <= 100");
//	parseLimit("20");  // 20
//	parseLimit("abc"); // ArkErrors: must be a well-formed integer string
//
// Other converters: string.boolean.parse ("true"/"false"), string.date.parse,
// string.json.parse, string.url.parse, and .pipe(fn) for your own.
//
// A bad environment is the operator's mistake, found at startup. Throwing
// is right there: the service should refuse to start, saying which variable
// is wrong.
//
// TODO:
//  1. Turn PORT into a number from 1 to 65535, defaulting to "3000".
//  2. Turn DEBUG, when set, into a boolean.
import { type } from "arktype";

const Env = type({
	PORT: type("string.integer.parse").to("1 <= number <= 65535").default("3000"),
	DATABASE_URL: "string.url",
	"DEBUG?": "string.boolean.parse",
});

export interface Settings {
	port: number;
	databaseUrl: string;
	debug: boolean;
}

export function loadEnv(env: Record<string, string>): Settings {
	const e = Env.assert(env);
	return { port: e.PORT, databaseUrl: e.DATABASE_URL, debug: e.DEBUG ?? false };
}
