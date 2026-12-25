// Sound: two files, a list of objects in place of a Map, and a result in place of an exception
export interface Item {
	name: string;
	cents: number;
}

export type Reading = { ok: true; items: Item[] } | { ok: false; line: number };

export function read(text: string): Reading {
	const items: Item[] = [];
	let line = 0;
	for (const raw of text.split(/\r?\n/)) {
		line++;
		const [amount = "", ...words] = raw.trim().split(/ +/);
		if (amount === "") continue;
		if (words.length === 0 || !/^-?\d+(\.\d\d?)?$/.test(amount)) return { ok: false, line };
		const name = words.join(" ");
		const cents = Math.round(Number(amount) * 100);
		const known = items.find((item) => item.name === name);
		if (known === undefined) items.push({ name, cents });
		else known.cents += cents;
	}
	return { ok: true, items };
}
