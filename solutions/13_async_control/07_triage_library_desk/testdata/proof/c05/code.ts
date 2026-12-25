interface Central {
	extend(loanId: string): Promise<void>;
}

async function extendLoan(central: Central, loanId: string): Promise<void> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await central.extend(loanId);
		} catch (err) {
			if (attempt === 3) throw err;
		}
	}
}

export { extendLoan };
