interface Owner {
	id: string;
	name: string;
	phone: string | undefined;
}

function toRegister(owner: Owner): string {
	return JSON.stringify(owner);
}

export { toRegister, type Owner };
