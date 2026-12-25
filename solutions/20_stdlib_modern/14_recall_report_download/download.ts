// The download endpoint reads a finished report from disk. A slow disk must
// not hang the request, so readReport gives up after `ms` with a
// TimeoutError, and it warns when it does, so the operations team can see
// slow disks in the logs.
//
// The logs are full of "took longer than" warnings for downloads that
// finished in a few milliseconds. An idea from an earlier chapter is wrong
// in this code.
//
// Done when: `readReport` returns the file's text when the read finishes in
// time, without any warning then or later, and rejects with a
// `TimeoutError` and one warning when it does not.
import { readFile } from "node:fs/promises";

export class TimeoutError extends Error {
	override name = "TimeoutError";
}

export type Read = (path: string) => Promise<string>;

export async function readReport(
	path: string,
	ms: number,
	warn: (message: string) => void,
	read: Read = (p) => readFile(p, "utf8"),
): Promise<string> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timedOut = new Promise<never>((_, reject) => {
		timer = setTimeout(() => {
			warn(`${path} took longer than ${ms}ms`);
			reject(new TimeoutError(`reading ${path} timed out after ${ms}ms`));
		}, ms);
	});
	try {
		return await Promise.race([read(path), timedOut]);
	} finally {
		clearTimeout(timer);
	}
}
