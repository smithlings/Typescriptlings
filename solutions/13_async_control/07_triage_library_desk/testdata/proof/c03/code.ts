interface Fee {
	title: string;
	euros: number;
}

function mayBorrow(fees: readonly Fee[], paid: number): boolean {
	const owed = fees.reduce((sum, fee) => sum + fee.euros, 0);
	return paid >= owed;
}

export { mayBorrow };
