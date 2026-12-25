interface Door {
	visitor: { name: string } | null;
	open(): Promise<void>;
}

async function welcome(door: Door, say: (text: string) => void): Promise<void> {
	if (door.visitor === null) return;
	await door.open();
	if (door.visitor === null) return;
	say(`Welcome, ${door.visitor.name}!`);
}

export { welcome };
