// Sound: a union built from digits, which stays quick at 5,000. A wrong number that is written out does not compile
export interface OrderLine {
	sku: string;
	pieces: number;
}
type D = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type Lead = Exclude<D, 0>;
type ToNumber<S extends string> = S extends `${infer N extends number}` ? N : never;
export type Quantity = ToNumber<`${Lead}` | `${Lead}${D}` | `${Lead}${D}${D}` | `${1 | 2 | 3 | 4}${D}${D}${D}` | "5000">;
const isQuantity = (n: unknown): n is Quantity => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 5000;
function toQ(n: number): Quantity {
	if (!isQuantity(n)) throw new RangeError(`want 1 to 5000, got ${String(n)}`);
	return n;
}
export const addToOrder = (lines: readonly OrderLine[], sku: string, pieces: Quantity): OrderLine[] => [...lines, { sku, pieces }];
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, toQ(typedIn));
export const doubleLine = (line: OrderLine): OrderLine[] => addToOrder([], line.sku, toQ(line.pieces * 2));
export function sharedBetween(schools: number, sku: string, pieces: number): OrderLine[] {
	let lines: OrderLine[] = [];
	for (let i = 0; i < schools; i++) lines = addToOrder(lines, sku, toQ(pieces / schools));
	return lines;
}
export const repeatOrder = (old: readonly { sku: string; pieces: number }[]): OrderLine[] =>
	old.reduce<OrderLine[]>((lines, l) => addToOrder(lines, l.sku, toQ(l.pieces)), []);
