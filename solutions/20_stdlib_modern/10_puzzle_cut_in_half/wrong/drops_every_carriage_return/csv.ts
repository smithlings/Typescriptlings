// Wrong: \r is a part of the line end, but in quotes it belongs to the text
// Caught by: a line end in quotes belongs to the field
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
				else if (char !== "\r") this.#field += char;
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
