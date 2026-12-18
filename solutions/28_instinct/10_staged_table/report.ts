// This exercise grows in stages, like a feature after it ships. Stage 1
// is below; the runner shows the next stage's tests once this one passes,
// and after each stage it prints how many lines and files you changed,
// next to the reference. A design that makes the next change cheap is
// usually the better one, even when both pass today.
//
// renderTable prints rows for a terminal: each column as wide as its widest
// cell, cells padded on the right and separated by two spaces, a line of
// dashes under the headers, and no spaces at the end of a line:
//
//	name   city
//	-----  ------
//	Ada    London
//
// Done when: `renderTable` passes the tests of every stage.
export type Format = "text" | "markdown";

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

/** How many characters a reader sees: "Zoe\u0301" is 3, not 4. */
function width(text: string): number {
	return [...segmenter.segment(text)].length;
}

function pad(text: string, to: number): string {
	return text + " ".repeat(Math.max(0, to - width(text)));
}

function renderText(headers: string[], rows: string[][]): string {
	const all = [headers, ...rows];
	const widths = headers.map((_, col) => Math.max(...all.map((row) => width(row[col] ?? ""))));
	const line = (cells: string[]) =>
		cells
			.map((cell, col) => pad(cell, widths[col] ?? 0))
			.join("  ")
			.trimEnd();
	return [line(headers), line(widths.map((w) => "-".repeat(w))), ...rows.map(line)].join("\n");
}

function renderMarkdown(headers: string[], rows: string[][]): string {
	const line = (cells: string[]) => `| ${cells.map((c) => c.replaceAll("|", "\\|")).join(" | ")} |`;
	return [line(headers), line(headers.map(() => "---")), ...rows.map(line)].join("\n");
}

export function renderTable(headers: string[], rows: string[][], format: Format = "text"): string {
	return format === "markdown" ? renderMarkdown(headers, rows) : renderText(headers, rows);
}
