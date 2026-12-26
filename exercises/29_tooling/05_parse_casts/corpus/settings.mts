import { YAML } from "./yaml.mts";

export interface Settings {
	retries: number;
	since: Date;
}

export function fromYaml(text: string): Settings {
	return YAML.parse(text) as Settings;
}

export function fromJson(text: string): Settings {
	const revive = (key: string, value: unknown) => (key === "since" ? new Date(String(value)) : value);
	return (JSON.parse(text, revive)) as Settings;
}

/*
 * Old loader, kept for reference:
 * const s = JSON.parse(text) as Settings;
 */
export function size(text: string): number {
	return Object.keys(JSON.parse(text) as object).length;
}
