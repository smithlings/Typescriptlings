// I AM NOT DONE

// A release script writes the package.json of a library before it is
// published. Its "exports" field lists the subpaths consumers may import,
// and blocks the folders that must stay private even when a wildcard such
// as "./*" would match them, by giving each private pattern an entry that
// Node reads as refused. An idea from an earlier chapter is wrong in this
// code.
//
// Done when: `packageJson` writes a package.json in which every public
// subpath maps to its file and every private pattern is refused by Node.
export function packageJson(name: string, publicPaths: Readonly<Record<string, string>>, privatePatterns: readonly string[]): string {
	const exports: Record<string, string | undefined> = { ...publicPaths };
	for (const pattern of privatePatterns) exports[pattern] = undefined;
	return `${JSON.stringify({ name, type: "module", exports }, null, "\t")}\n`;
}
