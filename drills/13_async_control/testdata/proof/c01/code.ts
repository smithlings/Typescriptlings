import { createHash } from "node:crypto";

type Read = (path: string) => Promise<Uint8Array>;

async function checksums(paths: readonly string[], read: Read): Promise<Map<string, string>> {
	const entries = await Promise.all(
		paths.map(async (path) => {
			const picture = await read(path);
			return [path, createHash("sha256").update(picture).digest("hex")] as const;
		}),
	);
	return new Map(entries);
}

export { checksums };
