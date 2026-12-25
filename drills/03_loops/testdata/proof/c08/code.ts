interface Payment {
	id: string;
	amount: number;
}

function agrees(payments: readonly Payment[], bankTotal: number): boolean {
	let sum = 0;
	for (const payment of payments) sum += payment.amount;
	return sum === bankTotal;
}

export { agrees };
