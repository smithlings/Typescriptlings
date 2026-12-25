interface Basket {
	prices: number[];
	voucher: { code: string; minimumCents: number } | null;
}

function confirm(basket: Basket, recalculate: (basket: Basket) => number): string {
	if (basket.voucher === null) return "No voucher used";
	const cents = recalculate(basket);
	return `Voucher ${basket.voucher.code} used, new total ${cents} cents`;
}

export { confirm };
