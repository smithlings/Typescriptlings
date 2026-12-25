interface Loan {
	title: string;
	due: string;
}

function nextDue(loans: readonly Loan[]): string | undefined {
	const dates = loans.map((loan) => loan.due);
	return dates.toSorted()[0];
}

export { nextDue };
