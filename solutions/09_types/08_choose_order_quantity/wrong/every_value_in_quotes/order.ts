// Wrong: 501 and "501" give the same message, so nobody can see which of them was text
// Caught by: the error says which value was wrong
export interface OrderLine { sku: string; pieces: number }
/** 501 and "501" give the same message, so the quotes say nothing. */
export function addToOrder(lines: readonly OrderLine[], sku: string, quantity: number): OrderLine[] {
	if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) throw new RangeError(`want 1 to 500, got "${quantity}"`);
	return [...lines, { sku, pieces: quantity }];
}
export const starterSet = (): OrderLine[] => addToOrder(addToOrder([], "FERN-1", 20), "SOIL-1", 5);
export const fromPage = (lines: readonly OrderLine[], sku: string, typedIn: number): OrderLine[] => addToOrder(lines, sku, typedIn);
