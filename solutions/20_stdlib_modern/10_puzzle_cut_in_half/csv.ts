// "Read a customer list as CSV while it arrives, wherever the network cuts it."
//
// A shop for sheet music moves to new software. The old one sends its customers as
// one long CSV file, larger than the memory of the server. `fetch` hands the file
// over in pieces, and the pieces end where the network likes, not where a line does.
// A piece is a `Uint8Array`, a list of bytes, and a `TextDecoder` makes text of bytes.
//
// Done when: `readCsv` gives every line of the file as a list of its fields, and
//  - a field in quotes can hold a comma, a line end, and a quote that is written
//    twice: "Ann ""Annie"" Lee". It comes out as it was meant
//  - a line ends with \n or \r\n, and the last one can also end with the file
//  - it makes no difference where the pieces end, and a piece can be empty
//  - a field keeps its spaces, and a field in quotes can be empty, also as the only one
//    of its line
//  - each line is given out before the piece after it is asked for
//  - a file that stops inside quotes has not arrived whole, and that is an Error
//
// Quotes stand around a whole field or not at all, no line is empty, and outside quotes
// a \r stands only before a \n.
/** Turns text into lines of fields. It remembers where it stopped, so the text can come in pieces. */
class CsvReader {
	#fields: string[] = [];
	#field = "";
	/** After a quote inside quotes nobody knows yet: the field is over, or a second quote follows. */
	#place: "plain" | "quoted" | "after a quote" = "plain";

	/** The lines that end in this piece of text. */
	*read(text: string): Generator<string[], void, undefined> {
		for (const char of text) {
			if (this.#place === "quoted") {
				if (char === '"') this.#place = "after a quote";
				else this.#field += char;
			} else if (char === '"') {
				if (this.#place === "after a quote") this.#field += char;
				this.#place = "quoted";
			} else if (char === ",") {
				this.#endField();
			} else if (char === "\n") {
				yield this.#endLine();
			} else if (char !== "\r") {
				this.#field += char;
			}
		}
	}

	/** The last line, if the file does not end with a line end. */
	*end(): Generator<string[], void, undefined> {
		if (this.#place === "quoted") throw new Error("the file stops inside quotes, so a part of it is missing");
		if (this.#fields.length > 0 || this.#field !== "" || this.#place === "after a quote") yield this.#endLine();
	}

	#endField(): void {
		this.#fields.push(this.#field);
		this.#field = "";
		this.#place = "plain";
	}

	#endLine(): string[] {
		this.#endField();
		const fields = this.#fields;
		this.#fields = [];
		return fields;
	}
}

export async function* readCsv(pieces: AsyncIterable<Uint8Array>): AsyncGenerator<string[], void, undefined> {
	const decoder = new TextDecoder();
	const reader = new CsvReader();
	for await (const piece of pieces) {
		// With `stream`, the decoder keeps half a letter until its other half comes.
		yield* reader.read(decoder.decode(piece, { stream: true }));
	}
	yield* reader.read(decoder.decode());
	yield* reader.end();
}
