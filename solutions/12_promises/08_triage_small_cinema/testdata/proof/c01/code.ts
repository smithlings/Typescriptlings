async function popcornList(guests: readonly string[], isMember: (guest: string) => Promise<boolean>): Promise<string[]> {
	return guests.filter(async (guest) => await isMember(guest));
}

export { popcornList };
