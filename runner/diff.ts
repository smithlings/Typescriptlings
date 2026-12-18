// Line counting for the cost report and the CHOOSE reveal: how many lines a
// change added and removed, by longest common subsequence.
import { lines } from "./text.ts";

function table(x: string[], y: string[]): number[][] {
	const lcs = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
	for (let i = x.length - 1; i >= 0; i--) {
		for (let j = y.length - 1; j >= 0; j--) {
			lcs[i]![j] = x[i] === y[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
		}
	}
	return lcs;
}

/** The lines of b that are not in a (prefixed "+ ") and of a not in b ("- "), in order. */
export function diff(a: string, b: string): string[] {
	const x = lines(a);
	const y = lines(b);
	const lcs = table(x, y);
	const out: string[] = [];
	let i = 0;
	let j = 0;
	while (i < x.length || j < y.length) {
		if (i < x.length && j < y.length && x[i] === y[j]) {
			i++;
			j++;
		} else if (j < y.length && (i === x.length || lcs[i]![j + 1]! >= lcs[i + 1]![j]!)) {
			out.push(`+ ${y[j++]}`);
		} else {
			out.push(`- ${x[i++]}`);
		}
	}
	return out;
}

/** Drops blank lines and // comment lines, so only code counts. */
export const codeOnly = (text: string): string =>
	lines(text)
		.filter((l) => l.trim() !== "" && !l.trim().startsWith("//"))
		.map((l) => `${l}\n`)
		.join("");

export interface Stats {
	added: number;
	removed: number;
	/** Files with at least one added or removed line. */
	files: number;
}

/** Counts the code lines changed between two sets of files, by name. */
export function compareFiles(a: Map<string, string>, b: Map<string, string>): Stats {
	const s: Stats = { added: 0, removed: 0, files: 0 };
	for (const name of new Set([...a.keys(), ...b.keys()])) {
		const d = diff(codeOnly(a.get(name) ?? ""), codeOnly(b.get(name) ?? ""));
		const added = d.filter((l) => l.startsWith("+")).length;
		s.added += added;
		s.removed += d.length - added;
		if (d.length > 0) s.files++;
	}
	return s;
}

export const describe = (s: Stats): string => `+${s.added} -${s.removed} lines in ${s.files} file${s.files === 1 ? "" : "s"}`;
