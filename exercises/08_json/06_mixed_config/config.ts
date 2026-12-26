// I AM NOT DONE

// Load a service config from JSON text. Validate it at the boundary and
// return a typed, readonly value, or throw an error that says which field is
// wrong. A bad config must stop the service at startup, not at 3am.
//
// Done when: `loadConfig` returns a `Config` for valid text with retries
// defaulting to 3 (and 0 kept), and throws an error naming config.port,
// config.databaseUrl or config.retries for a bad value, a databaseUrl that is
// not a URL included. Such an address often has a password in it, and errors
// end up in logs, so the message does not show the databaseUrl.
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
	if (typeof databaseUrl !== "string") {
		throw new Error(`config.databaseUrl: expected a URL, got ${JSON.stringify(databaseUrl)}`);
	}
	const retries = field(data, "retries") || 3;
	if (!Number.isInteger(retries) || (retries as number) < 0) {
		throw new Error(`config.retries: expected a whole number, got ${JSON.stringify(retries)}`);
	}
	return Object.freeze({ port: port as number, databaseUrl, retries: retries as number });
}
