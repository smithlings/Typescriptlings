// Wrong: accepts port 80.5
// Caught by: each bad variable is named in the error
const LEVELS = ["debug", "info", "warn", "error"] as const;
export type LogLevel = (typeof LEVELS)[number];

export interface Env {
	readonly port: number;
	readonly databaseUrl: URL;
	readonly logLevel: LogLevel;
}

export function loadEnv(env: Readonly<Record<string, string | undefined>>): Env {
	const port = Number(env.PORT ?? "3000");
	if (!(port > 0 && port <= 65_535)) {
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
