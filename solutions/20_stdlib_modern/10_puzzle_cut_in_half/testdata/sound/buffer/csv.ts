// Sound: keeps the open line as text, counts quotes to find its end, and then splits it with an expression. It is short, but a very long line is read again with every piece
function split(line: string): string[] {
	const fields: string[] = [];
	let quotes = 0;
	let from = 0;
	for (let i = 0; i <= line.length; i++) {
		if (line[i] === '"') quotes++;
		if (i === line.length || (line[i] === "," && quotes % 2 === 0)) {
			const field = line.slice(from, i);
			fields.push(field.startsWith('"') ? field.slice(1, -1).replaceAll('""', '"') : field);
			from = i + 1;
		}
	}
	return fields;
}
export async function* readCsv(pieces: AsyncIterable<Uint8Array>): AsyncGenerator<string[], void, undefined> {
	const decoder = new TextDecoder();
	let open = "";
	for await (const piece of pieces) {
		open += decoder.decode(piece, { stream: true });
		let quotes = 0;
		let from = 0;
		for (let i = 0; i < open.length; i++) {
			if (open[i] === '"') quotes++;
			else if (open[i] === "\n" && quotes % 2 === 0) {
				yield split(open.slice(from, i).replace(/\r$/, ""));
				from = i + 1;
			}
		}
		open = open.slice(from);
	}
	open += decoder.decode();
	if ((open.split('"').length - 1) % 2 === 1) throw new Error("the file stops inside quotes");
	if (open !== "") yield split(open);
}
