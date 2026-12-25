interface Member {
	family: string;
	phone: string;
}

function phoneList(members: readonly Member[]): string[] {
	return members.map((member) => `${member.family}, ${member.phone}`).toSorted();
}

export { phoneList };
