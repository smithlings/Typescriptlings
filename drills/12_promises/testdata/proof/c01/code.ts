interface Shop {
	account(customerNumber: string): Promise<{ id: string; name: string }>;
	orders(accountId: string): Promise<string[]>;
}

async function helpDesk(shop: Shop, customerNumber: string): Promise<string> {
	const account = await shop.account(customerNumber);
	const orders = await shop.orders(account.id);
	return `${account.name}: ${orders.length} orders`;
}

export { helpDesk };
