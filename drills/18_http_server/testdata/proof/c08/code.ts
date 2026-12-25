interface Tills {
	shops(region: string): Promise<string[]>;
	sales(shop: string): Promise<number>;
}

async function salesPerRegion(tills: Tills, regions: readonly string[]): Promise<number[]> {
	return Promise.all(
		regions.map(async (region) => {
			const shops = await tills.shops(region);
			const sales = await Promise.all(shops.map((shop) => tills.sales(shop)));
			return sales.reduce((sum, cents) => sum + cents, 0);
		}),
	);
}

export { salesPerRegion };
