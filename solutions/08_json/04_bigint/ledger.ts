// Numbers above 2^53 lose precision, which matters for 64-bit ids from a
// database or snowflake ids. bigint holds them exactly, but JSON.stringify
// throws on a bigint, and JSON.parse turns a long number into a rounded float
// before you can stop it. Send big ids as strings, and convert at the
// boundary.
//
//	JSON.parse("9007199254740993"); // 9007199254740992
//
// Done when: `toWire` serialises an `Entry` with its id as an exact decimal
// string.
export interface Entry {
	id: bigint;
	memo: string;
}

export function toWire(entry: Entry): string {
	return JSON.stringify(entry, (_key, value: unknown) => (typeof value === "bigint" ? value.toString() : value));
}
