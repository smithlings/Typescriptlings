// Wrong: the rest is kept, but a line end in quotes is taken for the end of the line
// Caught by: a line end in quotes belongs to the field
export async function* readCsv(pieces: AsyncIterable<Uint8Array>): AsyncGenerator<string[], void, undefined> {
	const decoder = new TextDecoder();
	let rest = "";
	for await (const piece of pieces) {
		rest += decoder.decode(piece, { stream: true });
		const lines = rest.split(/\r?\n/);
		rest = lines.pop() ?? "";
		for (const line of lines) yield fields(line);
	}
	if (rest !== "") yield fields(rest);
}

function fields(line: string): string[] {
	return Array.from(line.matchAll(/(?<=^|,)(?:"((?:[^"]|"")*)"|([^,]*))(?=,|$)/g), (m) => m[1]?.replaceAll('""', '"') ?? m[2] ?? "");
}
