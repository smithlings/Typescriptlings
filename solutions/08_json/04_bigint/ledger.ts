// Numbers above 2^53 lose precision, which matters for 64-bit ids from a
// database or Twitter-style snowflakes. bigint holds them exactly, but
// JSON.stringify throws on a bigint, and JSON.parse turns a long number into
// a rounded float before you can stop it.
//
// Send big ids as strings, and convert at the boundary:
//
//	JSON.stringify(value, (_key, v) => (typeof v === "bigint" ? v.toString() : v));
//
// TODO:
//  1. Serialise the entry with its bigint id as a string.
export interface Entry {
	id: bigint;
	memo: string;
}

export function toWire(entry: Entry): string {
	return JSON.stringify(entry, (_key, value: unknown) => (typeof value === "bigint" ? value.toString() : value));
}
