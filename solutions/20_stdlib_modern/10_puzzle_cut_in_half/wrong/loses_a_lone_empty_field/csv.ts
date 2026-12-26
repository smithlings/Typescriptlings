// Wrong: a last line that is one empty field in quotes is lost
// Caught by: two quotes alone are a line with one empty field
export async function* readCsv(pieces: AsyncIterable<Uint8Array>): AsyncGenerator<string[], void, undefined> {
	const decoder = new TextDecoder();
	let row: string[] = [];
	let field = "";
	let state = "plain" as "plain" | "quoted" | "quote";
	let cr = false;
	function* feed(text: string): Generator<string[], void, undefined> {
		
		for (const ch of text) {
			if (state === "quoted") {
				if (ch === '"') state = "quote";
				else field += ch;
				continue;
			}
			if (state === "quote") {
				state = "plain";
				if (ch === '"') {
					field += '"';
					state = "quoted";
					continue;
				}
			}
			if (cr) {
				cr = false;
				if (ch !== "\n") field += "\r";
			}
			if (ch === '"') {
				state = "quoted";
			} else if (ch === ",") {
				row.push(field);
				field = "";
			} else if (ch === "\r") cr = true;
			else if (ch === "\n") {
				yield [...row, field];
				row = [];
				field = "";
			} else {
				field += ch;
			}
		}
	}
	for await (const piece of pieces) yield* feed(decoder.decode(piece, { stream: true }));
	yield* feed(decoder.decode());
	if (state === "quoted") throw new Error("the file stops inside quotes");
	if (field !== "" || row.length > 0) yield [...row, field];
}
