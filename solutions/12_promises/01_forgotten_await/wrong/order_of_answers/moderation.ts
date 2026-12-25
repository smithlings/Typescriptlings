// Wrong: collects the banned ids in the order in which the answers arrive
// Caught by: the banned users keep their order when the first answer comes last
type Lookup = (id: string) => Promise<boolean>;

export async function canPost(userId: string, isBanned: Lookup): Promise<boolean> {
	if (await isBanned(userId)) return false;
	return true;
}

export async function bannedAmong(userIds: readonly string[], isBanned: Lookup): Promise<string[]> {
	const found: string[] = [];
	await Promise.all(
		userIds.map(async (id) => {
			if (await isBanned(id)) found.push(id);
		}),
	);
	return found;
}

export function isKnownSpammer(userId: string, isListed: Lookup): Promise<boolean> {
	return isListed(userId);
}
