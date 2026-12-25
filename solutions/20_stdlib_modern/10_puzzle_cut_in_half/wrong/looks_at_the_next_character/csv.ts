// Wrong: the second quote of a pair can be in the next piece, and then there is no next character
// Caught by: the file is the same wherever it is cut
export async function* readCsv(pieces: AsyncIterable<Uint8Array>): AsyncGenerator<string[], void, undefined> {
	const decoder = new TextDecoder();
	let fields: string[] = [];
	let field = "";
	let quoted = false;
	for await (const piece of pieces) {
		const text = decoder.decode(piece, { stream: true });
		for (let i = 0; i < text.length; i++) {
			const char = text[i];
			if (quoted && char === '"' && text[i + 1] === '"') {
				field += '"';
				i++;
			} else if (char === '"') quoted = !quoted;
			else if (quoted) field += char;
			else if (char === ",") {
				fields.push(field);
				field = "";
			} else if (char === "\n") {
				yield [...fields, field];
				fields = [];
				field = "";
			} else if (char !== "\r") field += char;
		}
	}
	if (quoted) throw new Error("the file stops inside quotes");
	if (fields.length > 0 || field !== "") yield [...fields, field];
}
