// Wrong: the rules are right, but the file is larger than the memory
// Caught by: each line is given out before the next piece is asked for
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
	const all = await Array.fromAsync(pieces);
	const reader = new CsvReader();
	yield* reader.read(new TextDecoder().decode(Buffer.concat(all)));
	yield* reader.end();
}
