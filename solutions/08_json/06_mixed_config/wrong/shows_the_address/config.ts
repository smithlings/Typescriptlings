// Wrong: the message has the whole address in it, and the password with it
// Caught by: the message about a bad databaseUrl does not show the password in it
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
	if (typeof databaseUrl !== "string" || !URL.canParse(databaseUrl)) {
		throw new Error(`config.databaseUrl: expected a URL, got ${JSON.stringify(databaseUrl)}`);
	}
	const retries = field(data, "retries") ?? 3;
	if (!Number.isInteger(retries) || (retries as number) < 0) {
		throw new Error(`config.retries: expected a whole number, got ${JSON.stringify(retries)}`);
	}
	return Object.freeze({ port: port as number, databaseUrl, retries: retries as number });
}
