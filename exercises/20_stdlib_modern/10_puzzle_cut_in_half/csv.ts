// I AM NOT DONE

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
export async function* readCsv(pieces: AsyncIterable<Uint8Array>): AsyncGenerator<string[], void, undefined> {
	for await (const piece of pieces) {
		for (const line of new TextDecoder().decode(piece).split("\n")) {
			yield line.split(",");
		}
	}
}
