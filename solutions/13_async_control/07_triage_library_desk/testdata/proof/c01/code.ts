interface Member {
	fullName: string;
	nickname: string | null;
}

function nameOnCard(member: Member): string {
	return member.nickname || member.fullName;
}

export { nameOnCard };
