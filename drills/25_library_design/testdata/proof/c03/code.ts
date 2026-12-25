interface Store {
	admins(): Promise<string[]>;
	removeAdmin(member: string): Promise<void>;
}

async function stepDown(store: Store, member: string): Promise<string> {
	const admins = await store.admins();
	if (!admins.includes(member)) return "You are not an administrator.";
	if (admins.length === 1) return "Name someone else first.";
	await store.removeAdmin(member);
	return "Done.";
}

export { stepDown };
