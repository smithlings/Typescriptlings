// Wrong: only looks for "://" in the databaseUrl
// Caught by: each bad field is named in the error
export interface Config {
	readonly port: number;
	readonly databaseUrl: string;
	readonly retries: number;
}

function field(data: object, name: string): unknown {
	return name in data ? (data as Record<string, unknown>)[name] : undefined;
}

export function loadConfig(text: string): Config {
	const data: unknown = JSON.parse(text);
	if (typeof data !== "object" || data === null) throw new Error("config: expected a JSON object");
	const port = field(data, "port");
	if (!Number.isInteger(port) || (port as number) < 1 || (port as number) > 65535) {
		throw new Error(`config.port: expected 1 to 65535, got ${JSON.stringify(port)}`);
	}
	const databaseUrl = field(data, "databaseUrl");
	if (typeof databaseUrl !== "string" || !databaseUrl.includes("://")) {
		throw new Error("config.databaseUrl: expected a URL");
	}
	const retries = field(data, "retries") ?? 3;
	if (!Number.isInteger(retries) || (retries as number) < 0) {
		throw new Error(`config.retries: expected a whole number, got ${JSON.stringify(retries)}`);
	}
	return Object.freeze({ port: port as number, databaseUrl, retries: retries as number });
}
