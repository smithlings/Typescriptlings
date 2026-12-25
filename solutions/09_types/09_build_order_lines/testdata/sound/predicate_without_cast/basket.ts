import { newLine, type OrderLine } from "./line.ts";
export const together = (one: OrderLine, other: OrderLine): OrderLine => newLine(one.sku, one.pieces + other.pieces);
export const changePieces = (line: OrderLine, typedIn: number): OrderLine => newLine(line.sku, typedIn);
export const weekly = (list: readonly { sku: string; pieces: number }[]): OrderLine[] =>
	list.map(({ sku, pieces }) => newLine(sku, pieces));
export const loadingText = (lines: readonly OrderLine[]): string => lines.map((line) => `${line.pieces} x ${line.sku}`).join("\n");
