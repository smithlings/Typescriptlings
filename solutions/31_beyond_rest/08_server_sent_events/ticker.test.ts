import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { createApp, type Item, type News } from "./ticker.ts";

/** A match with a list of items that have already happened. */
function match(...texts: string[]) {
	const items: Item[] = [];
	const listeners = new Set<(item: Item) => void>();
	const happens = (text: string) => {
		const item = { id: items.length + 1, minute: items.length * 10, text };
		items.push(item);
		for (const listener of listeners) listener(item);
	};
	texts.forEach(happens);
	const news: News = {
		after: (id) => items.filter((item) => item.id > id),
		listen(listener) {
			// Each call counts, also one with the same function.
			const own = (item: Item) => listener(item);
			listeners.add(own);
			return () => {
				listeners.delete(own);
			};
		},
	};
	return { app: createApp(news), happens, listeners };
}

/** A fan who reads the news as a browser does. */
async function fan(app: ReturnType<typeof createApp>, lastId?: string) {
	const res = await app.request("/news", { headers: lastId === undefined ? {} : { "Last-Event-ID": lastId } });
	assert.equal(res.status, 200);
	assert.match(res.headers.get("content-type") ?? "", /^text\/event-stream/, "a browser reads events only from an answer of this type");
	const reader = (res.body ?? assert.fail("the answer has no body")).pipeThrough(new TextDecoderStream()).getReader();
	let text = "";
	return {
		/** The next events, as `id text`. It stops waiting when nothing more comes. */
		async next(count: number): Promise<string[]> {
			const events: string[] = [];
			while (events.length < count) {
				const end = text.indexOf("\n\n");
				if (end === -1) {
					const chunk = await Promise.race([reader.read(), sleep(300, undefined, { ref: false })]);
					if (chunk?.value === undefined) break;
					text += chunk.value;
					continue;
				}
				events.push(parsed(text.slice(0, end)));
				text = text.slice(end + 2);
			}
			return events;
		},
		async leaves(): Promise<void> {
			await reader.cancel();
			await sleep(20); // the server may need a moment to notice
		},
	};
}

/** Reads one event by the rules: a line that is not `name: value` with a known name is skipped. */
function parsed(event: string): string {
	const lines = event.split("\n").map((line) => /^(id|data): ?(.*)$/.exec(line));
	const fieldOf = (name: string) => lines.flatMap((line) => (line?.[1] === name ? [line[2]] : [])).join("\n");
	const data = fieldOf("data");
	try {
		return `${fieldOf("id") || "without id"} ${JSON.parse(data).text}`;
	} catch {
		return assert.fail(`the data of an event is not JSON: ${data}`);
	}
}

test("a new fan gets what happens from now on", async () => {
	const { app, happens } = match("Kick-off");
	const ada = await fan(app);
	happens("Goal!");
	happens("Corner");
	assert.deepEqual(await ada.next(2), ["2 Goal!", "3 Corner"]);
	await ada.leaves();
});

test("a fan who comes back gets what was missed, and then the rest", async () => {
	const { app, happens } = match("Kick-off", "Goal!", "Red card");
	const ada = await fan(app, "1");
	happens("Final whistle");
	assert.deepEqual(await ada.next(3), ["2 Goal!", "3 Red card", "4 Final whistle"], "the fan had seen everything up to 1");
	await ada.leaves();
	const later = match("Kick-off", "Goal!");
	const grace = await fan(later.app, "2");
	later.happens("Interview");
	assert.deepEqual(await grace.next(1), ["3 Interview"], "the fan had seen everything up to 2");
	await grace.leaves();
});

test("an id that is not a whole number of at least 0 counts as no id", async () => {
	for (const id of ["yesterday", "1.5", "-1", ""]) {
		const { app, happens } = match("Kick-off", "Goal!");
		const ada = await fan(app, id);
		happens("Corner");
		assert.deepEqual(await ada.next(1), ["3 Corner"], `the last id was "${id}"`);
		await ada.leaves();
	}
});

test("a text with several lines is one event", async () => {
	const { app, happens } = match();
	const ada = await fan(app);
	happens("Change:\n\nout 7\nin 11");
	happens("Corner");
	assert.deepEqual(await ada.next(2), ["1 Change:\n\nout 7\nin 11", "2 Corner"]);
	await ada.leaves();
});

test("when a fan leaves, the server stops listening for that one", async () => {
	const { app, happens, listeners } = match();
	const [ada, grace] = [await fan(app), await fan(app)];
	assert.equal(listeners.size, 2, "two fans are there");
	await ada.leaves();
	assert.equal(listeners.size, 1, `one of two fans has left, and the server has ${listeners.size} listeners`);
	happens("Goal!");
	assert.deepEqual(await grace.next(1), ["1 Goal!"], "the other fan is still there");
	await grace.leaves();
	assert.equal(listeners.size, 0, `both fans have left, and the server has ${listeners.size} listeners`);
});
