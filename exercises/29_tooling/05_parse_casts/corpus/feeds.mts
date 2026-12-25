import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

export interface Feed {
	title: string;
	entries: string[];
}

export const plain = (text: string): string => text.replaceAll(/"/g, "'");

export function readFeed(list: string, name: string): Feed {
	return JSON.parse(
		readFileSync(join(dirname(list), `${name} (1).json`), "utf8"),
	) as Feed;
}

export function headline(text: string): string {
	return `Now in the feed: ${(JSON.parse(text) as Feed).title}`;
}

export const help = (name: string): string => `The line
	const feed = JSON.parse(${name}) as Feed;
is refused. Write JSON.parse(${name}) as unknown.`;

export function titles(text: string): string[] {
	return check(JSON.parse(text)) as string[];
}

export function first(text: string): string {
	return JSON.parse(text as string).entries[0];
}

function check(value: unknown): unknown {
	if (!Array.isArray(value)) throw new Error("the feed is no list");
	return value;
}
