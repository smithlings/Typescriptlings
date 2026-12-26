// Every write and every delete of setup, of --remove and of the packs goes through here.
// Each one refuses when a part of the path is a link, because what a link leads to can
// belong to somebody else. A test keeps the files of the packs from going past this.
import { lstatSync, rmSync, writeFileSync } from "node:fs";
import * as fs from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { inRepo, REPO } from "./paths.ts";
import { Advice } from "./walk.ts";

/** The first part of the path that is a link, from the folder of the repo to path itself, or undefined. */
export function linkOnTheWay(path: string): string | undefined {
	const parts = relative(REPO, path).split(sep);
	if (parts[0] === "" || parts[0] === "..") throw new Error(`${path} is not inside the repo`);
	return parts
		.map((_, i) => join(REPO, ...parts.slice(0, i + 1)))
		.find((part) => lstatSync(part, { throwIfNoEntry: false })?.isSymbolicLink());
}

/** Returns path, or throws when it leads through a link. Programs that write get their paths from here too. */
export function own(path: string): string {
	const link = linkOnTheWay(path);
	if (link === undefined) return path;
	throw new Advice(
		`${inRepo(link)} is a link, and what it leads to may belong to somebody else. So nothing is written or deleted there. Put a real file or folder in its place, or delete the link itself and not what it leads to`,
	);
}

export const mkdir: (path: string, options: { recursive: true; mode?: number }) => Promise<unknown> = async (path, options) =>
	fs.mkdir(own(path), options);
export const writeFile = async (path: string, text: string, options?: { mode: number }): Promise<void> =>
	fs.writeFile(own(path), text, options);
export const appendFile = async (path: string, text: string): Promise<void> => fs.appendFile(own(path), text);
export const rename = async (from: string, to: string): Promise<void> => fs.rename(own(from), own(to));
export const rm = async (path: string, options?: { recursive?: boolean; force?: boolean }): Promise<void> => fs.rm(own(path), options);
export const rmdir = async (path: string): Promise<void> => fs.rmdir(own(path));
export const writeNow = (path: string, text: string, options: { mode: number }): void => writeFileSync(own(path), text, options);
export const rmNow = (path: string): void => rmSync(own(path), { force: true });
