// Node reads .env files itself; the dotenv package is no longer needed:
//
//	node --env-file=.env.development app.ts
//
// Variables already set in the real environment win over the file, so
// production can override anything. Commit a .env.example with safe values;
// never commit a .env with real secrets.
//
// Every value in process.env is a string or undefined. Code deep in the app
// that reads process.env.PORT itself is untestable, and finds a typo at the
// first request instead of at boot. So parse every variable once, at
// startup, into a typed object, and stop with a message naming the variable
// when one is wrong. loadEnv takes the environment as a parameter, so tests
// pass a plain object and main passes process.env.
//
// Done when: `loadEnv` returns an `Env` with defaults for PORT (3000) and
// LOG_LEVEL, and throws an Error naming the variable for a PORT that is not
// a whole number from 1 to 65535, or a missing or malformed DATABASE_URL. The
// address can have a password in it, so the message does not show it.
const LEVELS = ["debug", "info", "warn", "error"] as const;
export type LogLevel = (typeof LEVELS)[number];

export interface Env {
	readonly port: number;
	readonly databaseUrl: URL;
	readonly logLevel: LogLevel;
}

export function loadEnv(env: Readonly<Record<string, string | undefined>>): Env {
	const port = Number(env.PORT ?? "3000");
	if (!Number.isInteger(port) || port < 1 || port > 65_535) {
		throw new Error(`PORT must be a whole number from 1 to 65535, got ${JSON.stringify(env.PORT)}`);
	}
	const databaseUrl = env.DATABASE_URL;
	if (databaseUrl === undefined || !URL.canParse(databaseUrl)) {
		throw new Error(databaseUrl === undefined ? "DATABASE_URL is missing" : "DATABASE_URL is not a URL");
	}
	const logLevel = env.LOG_LEVEL ?? "info";
	if (!(LEVELS as readonly string[]).includes(logLevel)) {
		throw new Error(`LOG_LEVEL must be one of ${LEVELS.join(", ")}, got ${JSON.stringify(logLevel)}`);
	}
	return Object.freeze({ port, databaseUrl: new URL(databaseUrl), logLevel: logLevel as LogLevel });
}
