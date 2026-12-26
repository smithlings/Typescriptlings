// A pack is an opt-in part of the course. It lives in extras/<name>, with a
// package.json of its own, so that the core gets no dependency from it. A pack is
// off until setup has finished, and the core commands say nothing about one that is
// off. guides/extras.md describes the behaviour.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { REPO, ROOT, STATE, useFolders } from "./paths.ts";
import { lines } from "./text.ts";
import type { Walk } from "./walk.ts";

export interface Pack {
	name: string;
	teaches: string;
	needs: string;
	download: string;
	/** What setup says first, when it has no question. */
	opening?: string;
	setup(walk: Walk): Promise<void>;
	remove(walk: Walk): Promise<void>;
	/** What keeps the exercises from running, with the command that helps, or undefined. */
	missing(): Promise<string | undefined>;
	/** Takes out of a failed test's output what the service adds and no learner needs. */
	tidy?(output: string): string;
}

/** Starts the line that a test prints when the service it needs does not answer. extras/postgres/_kit prints it. */
export const NOT_RUN = "typescriptlings: not run: ";

export const packDir = (name: string): string => join(REPO, "extras", name);

/** Where setup and the runner keep everything about a pack. */
export const packState = (name: string): string => join(REPO, ".typescriptlings", "extras", name);

export const onFile = (name: string): string => join(packState(name), "on");

export const isOn = (p: Pick<Pack, "name">): boolean => existsSync(onFile(p.name));

export const setupCommand = (name: string): string => `npm run setup -- ${name}`;

let current: Pack | undefined;

export const currentPack = (): Pack | undefined => current;

/** Calls use while the runner works in the folders of the pack. */
export async function within<T>(p: Pack, use: () => Promise<T>): Promise<T> {
	const before = { current, root: ROOT, state: STATE };
	current = p;
	useFolders(packDir(p.name), packState(p.name));
	try {
		return await use();
	} finally {
		current = before.current;
		useFolders(before.root, before.state);
	}
}

/** The name of an exercise as a learner reads and types it: 03_loops/02_entries, or postgres/01_meter_readings. */
export const label = (name: string): string => (current === undefined ? name : `${current.name}/${name}`);

/** What a test said about a service that does not answer, or undefined. */
export function missingIn(output: string): string | undefined {
	if (current === undefined) return undefined;
	const line = lines(output).find((l) => l.trim().startsWith(NOT_RUN));
	return line?.trim().slice(NOT_RUN.length);
}
