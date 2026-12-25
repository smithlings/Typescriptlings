interface Day {
	special: { name: string; grain: string } | null;
}

interface Customer {
	email: string;
	avoids: string[];
}

function toMail(day: Day, customers: readonly Customer[]): string[] {
	if (day.special === null) return [];
	return customers.filter((c) => !c.avoids.includes(day.special!.grain)).map((c) => c.email);
}

export { toMail };
