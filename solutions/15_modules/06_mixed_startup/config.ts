import { readFile } from "node:fs/promises";

export interface Config {
	host: string;
	port: number;
}

function parseConfig(text: string): Config {
	const data: unknown = JSON.parse(text);
	if (typeof data !== "object" || data === null || !("host" in data) || typeof data.host !== "string") {
		throw new Error("settings.json: host must be a string");
	}
	if (!("port" in data) || !Number.isInteger(data.port)) throw new Error("settings.json: port must be a whole number");
	return { host: data.host, port: data.port as number };
}

export const config = parseConfig(await readFile(new URL("./settings.json", import.meta.url), "utf8"));
