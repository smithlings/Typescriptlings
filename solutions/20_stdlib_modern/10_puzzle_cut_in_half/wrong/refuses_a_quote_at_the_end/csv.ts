// Wrong: a file whose last field is in quotes, without a line end, is taken for half a file
// Caught by: the file can end right after a quote
export async function* readCsv(pieces: AsyncIterable<Uint8Array>): AsyncGenerator<string[], void, undefined> {
	const decoder = new TextDecoder();
	let row: string[] = [];
	let field = "";
	let started = false;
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
				started = true;
			} else if (ch === ",") {
				row.push(field);
				field = "";
				started = true;
			} else if (ch === "\r") cr = true;
			else if (ch === "\n") {
				yield [...row, field];
				row = [];
				field = "";
				started = false;
			} else {
				field += ch;
				started = true;
			}
		}
	}
	for await (const piece of pieces) yield* feed(decoder.decode(piece, { stream: true }));
	yield* feed(decoder.decode());
	if (state !== "plain") throw new Error("the file stops inside quotes");
	if (started) yield [...row, field];
}
