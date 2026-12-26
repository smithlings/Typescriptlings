// JavaScript lets you throw anything, so habits from shell scripts and old
// JavaScript throw a string: throw "bad port". A string has no stack trace,
// no name and no message property, and every catch block written for
// errors (instanceof Error, err.message, { cause }) skips it or prints
// undefined. TypeScript code throws Error objects, or a subclass of Error.
//
//	throw new RangeError(`retries must be 0 to 10, got ${n}`);
//
// Done when: `loadConfig` returns the port and host from the environment,
// and any problem is an Error whose message names the variable at fault.
export interface Config {
	readonly port: number;
	readonly host: string;
}

function parsePort(text: string): number {
	const port = Number(text);
	if (!Number.isInteger(port) || port < 1 || port > 65535) {
		throw new RangeError(`${JSON.stringify(text)} is not a port from 1 to 65535`);
	}
	return port;
}

function required(env: Record<string, string | undefined>, key: string): string {
	const value = env[key];
	if (value === undefined || value === "") throw new Error("is not set");
	return value;
}

function read<T>(env: Record<string, string | undefined>, key: string, parse: (text: string) => T): T {
	try {
		return parse(required(env, key));
	} catch (err) {
		if (err instanceof Error) throw new Error(`${key}: ${err.message}`, { cause: err });
		throw err;
	}
}

export function loadConfig(env: Record<string, string | undefined>): Config {
	return {
		port: read(env, "PORT", parsePort),
		host: read(env, "HOST", (text) => text),
	};
}
