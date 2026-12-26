interface Member {
	name: string;
	fee?: number;
}

function income(members: readonly Member[]): number {
	let euros = 0;
	for (const member of members) euros += member.fee || 40;
	return euros;
}

export { income };
