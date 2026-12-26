export interface Config {
	readonly appUrl: string;
	/** How long a password reset link works, in minutes. Defaults to 30. */
	readonly resetTtlMinutes: number;
}

/** Reads and checks the environment once, at startup. Throws naming the variable at fault. */
export function loadConfig(env: Readonly<Record<string, string | undefined>>): Config {
	const appUrl = env["APP_URL"];
	// URL.canParse alone would accept "localhost:3000", as an address with the scheme "localhost:".
	if (appUrl === undefined || !/^https?:$/.test(URL.parse(appUrl)?.protocol ?? "")) {
		throw new Error(`APP_URL must be an http or https URL, got ${JSON.stringify(appUrl)}`);
	}
	const rawTtl = env["RESET_TTL_MIN"] ?? "30";
	const resetTtlMinutes = Number(rawTtl);
	if (!Number.isInteger(resetTtlMinutes) || resetTtlMinutes < 1) {
		throw new Error(`RESET_TTL_MIN must be a whole number of minutes, got ${JSON.stringify(rawTtl)}`);
	}
	return Object.freeze({ appUrl, resetTtlMinutes });
}
