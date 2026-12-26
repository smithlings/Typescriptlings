interface Flat {
	address: string;
	contact: { name: string; phone: string } | null;
}

async function letter(id: string, fetchFlat: (id: string) => Promise<Flat>, print: (text: string) => Promise<void>): Promise<string> {
	const flat = await fetchFlat(id);
	if (flat.contact === null) return "no contact person";
	await print(`To the tenants of ${flat.address}`);
	return `sent, ask ${flat.contact.name} on ${flat.contact.phone}`;
}

export { letter };
