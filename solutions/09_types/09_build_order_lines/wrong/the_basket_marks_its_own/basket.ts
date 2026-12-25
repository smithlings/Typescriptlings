// Wrong: basket.ts marks the sum as checked without a check, and 600 bags leave again
// Caught by: no part of the basket makes a line that newLine would refuse
import { newLine, type OrderLine } from "./line.ts";

/** Two baskets of one customer become one. */
export function together(one: OrderLine, other: OrderLine): OrderLine {
	return { sku: one.sku, pieces: (one.pieces + other.pieces) as OrderLine["pieces"] };
}

/** The customer changes the number in the basket. */
export function changePieces(line: OrderLine, typedIn: number): OrderLine {
	return newLine(line.sku, typedIn);
}

/** The order that a hotel has in a list and repeats each week. */
export function weekly(list: readonly { sku: string; pieces: number }[]): OrderLine[] {
	return list.map(({ sku, pieces }) => newLine(sku, pieces));
}

/** What the people at the van read. */
export function loadingText(lines: readonly OrderLine[]): string {
	return lines.map((line) => `${line.pieces} x ${line.sku}`).join("\n");
}
