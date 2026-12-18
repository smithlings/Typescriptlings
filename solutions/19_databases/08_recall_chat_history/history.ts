// The chat service keeps messages in SQLite. Message ids come from the
// gateway as decimal strings and are stored in an INTEGER column, so that
// ordering by id orders by time. The history panel lists a channel's latest
// messages, and "jump to message" looks one up by its id.
//
// Since the gateway switched to its new id scheme, opening any channel's
// history fails with "RangeError: Value is too large to be represented as a
// JavaScript number". Channels from the test week, with ids like 17, load.
//
// Done when: `recentMessages` lists a channel's `Message` rows newest first
// with the exact id each was saved with by `saveMessage`, and `findMessage`
// finds each of them by that id.
import type { DatabaseSync, SQLOutputValue } from "node:sqlite";

export interface Message {
	id: string;
	channel: string;
	text: string;
}

const COLUMNS = "SELECT id, channel, text FROM messages";

function toMessage(row: Record<string, SQLOutputValue>): Message {
	return { id: String(row.id), channel: String(row.channel), text: String(row.text) };
}

export function saveMessage(db: DatabaseSync, message: Message): void {
	db.prepare("INSERT INTO messages (id, channel, text) VALUES (?, ?, ?)").run(BigInt(message.id), message.channel, message.text);
}

export function recentMessages(db: DatabaseSync, channel: string, limit: number): Message[] {
	const select = db.prepare(`${COLUMNS} WHERE channel = ? ORDER BY id DESC LIMIT ?`);
	select.setReadBigInts(true);
	return select.all(channel, limit).map(toMessage);
}

export function findMessage(db: DatabaseSync, id: string): Message | undefined {
	const select = db.prepare(`${COLUMNS} WHERE id = ?`);
	select.setReadBigInts(true);
	const row = select.get(BigInt(id));
	return row === undefined ? undefined : toMessage(row);
}
