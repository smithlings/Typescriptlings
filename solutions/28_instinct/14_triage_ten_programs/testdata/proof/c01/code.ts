type Keys = Map<string, string>;

function handOut(keys: Keys, locker: string, member: string): void {
	if (keys.has(locker)) throw new Error(`locker ${locker} is taken`);
	keys.set(locker, member);
}

function readKeys(lines: readonly string[]): Keys {
	const keys: Keys = new Map();
	for (const line of lines) {
		const [member = "", locker = ""] = line.split(";");
		handOut(keys, member, locker);
	}
	return keys;
}

export { readKeys };
