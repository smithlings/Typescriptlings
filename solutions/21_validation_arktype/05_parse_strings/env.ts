// Environment variables, query strings and form fields are always strings.
// "8080" is not a port until something turns it into the number 8080 and
// checks the range. arktype does both in the definition with a morph: a
// keyword ending in .parse converts, and .to() checks the result.
//
//	const parseLimit = type("string.integer.parse").to("1 <= number <= 100");
//	parseLimit("20");  // 20
//	parseLimit("abc"); // ArkErrors: must be a well-formed integer string
//
// There are .parse keywords for numbers, booleans, dates, JSON and URLs, and
// .pipe(fn) for your own. A bad environment is the mistake of the operator,
// the person who runs the service. It is found at startup: the service should
// refuse to start, naming the variable.
//
// Done when: `loadEnv` returns `Settings` with PORT as a number from 1 to
// 65535 (default 3000) and DEBUG as a boolean (default false), and throws
// naming PORT, DEBUG or DATABASE_URL when that variable is bad or missing.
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
