async function tellGuests(guests: readonly string[], send: (guest: string) => Promise<void>): Promise<void> {
	await Promise.all(guests.map((guest) => send(guest)));
}

export { tellGuests };
