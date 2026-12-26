// Wrong: new OrderLine({ sku, pieces }) makes a line without the check
// Caught by: no other door makes a line without the check
import { newLine, type OrderLine } from "./line.ts";

/** Two baskets of one customer become one. */
export function together(one: OrderLine, other: OrderLine): OrderLine {
	return newLine(one.sku, one.pieces + other.pieces);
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
