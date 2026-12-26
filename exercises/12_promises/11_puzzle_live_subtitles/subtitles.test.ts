import assert from "node:assert/strict";
import { test } from "node:test";
import { Subtitles } from "./subtitles.ts";

interface Call {
	sentence: string;
	answer: (translation: string) => void;
	fail: (error: Error) => void;
}

/** Lets everything happen that needs no answer from outside. */
const settle = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** A hall and the translation service. The test opens every answer by hand. */
function hall() {
	const calls: Call[] = [];
	const screen: string[] = [];
	const translate = (sentence: string): Promise<string> => {
		const { promise, resolve, reject } = Promise.withResolvers<string>();
		calls.push({ sentence, answer: resolve, fail: reject });
		return promise;
	};
	const subtitles = new Subtitles(translate, (line) => void screen.push(line));
	/** The sentence number n, counted from 1. */
	const call = (n: number): Call => calls[n - 1] ?? assert.fail(`the service was not asked for sentence ${n}, only for ${calls.length}`);
	const speak = (...sentences: string[]): void => sentences.forEach((sentence) => void subtitles.say(sentence));
	return { subtitles, screen, call, speak, asked: () => calls.map((c) => c.sentence) };
}

test("a sentence appears in translation", async () => {
	const { screen, call, speak } = hall();
	speak("Welcome.");
	call(1).answer("Willkommen.");
	await settle();
	assert.deepEqual(screen, ["Willkommen."]);
});

test("the lines stand in the order of the sentences", async () => {
	const { screen, call, speak } = hall();
	speak("One.", "Two.", "Three.");
	call(3).answer("Drei.");
	await settle();
	call(2).answer("Zwei.");
	await settle();
	call(1).answer("Eins.");
	await settle();
	assert.deepEqual(screen, ["Eins.", "Zwei.", "Drei."]);
});

test("every sentence is sent to the service at once", () => {
	const { asked, speak } = hall();
	speak("One.", "Two.", "Three.");
	assert.deepEqual(asked(), ["One.", "Two.", "Three."], "a sentence waits here before anybody has begun to translate it");
});

test("a line does not wait for the sentences after it", async () => {
	const { screen, call, speak } = hall();
	speak("One.", "Two.", "Three.");
	call(1).answer("Eins.");
	await settle();
	assert.deepEqual(screen, ["Eins."], "the first line is known, and nothing stands before it");
	call(3).answer("Drei.");
	await settle();
	assert.deepEqual(screen, ["Eins."], "sentence 2 has no translation yet");
	call(2).answer("Zwei.");
	await settle();
	assert.deepEqual(screen, ["Eins.", "Zwei.", "Drei."]);
	speak("Four.");
	call(4).answer("Vier.");
	await settle();
	assert.deepEqual(screen, ["Eins.", "Zwei.", "Drei.", "Vier."], "after a pause the subtitles go on");
});

test("a sentence that cannot be translated appears as it was spoken", async () => {
	const { screen, call, speak } = hall();
	speak(" One...", "Two.", "Three. ");
	call(1).fail(new Error("the service is busy"));
	call(2).answer("Zwei.");
	call(3).fail(new Error("the service is still busy"));
	await settle();
	assert.deepEqual(screen, [" One...", "Zwei.", "Three. "]);
});

test("a failure while an earlier sentence is still on its way keeps its place", async () => {
	const { screen, call, speak } = hall();
	speak("One.", "Two.", "Three.");
	call(2).fail(new Error("the service failed for sentence 2, while sentence 1 was on its way"));
	await settle();
	assert.deepEqual(screen, []);
	call(3).answer("Drei.");
	call(1).answer("Eins.");
	await settle();
	assert.deepEqual(screen, ["Eins.", "Two.", "Drei."]);
});

test("the same sentence twice gives two lines, each in its place", async () => {
	const { screen, call, speak } = hall();
	speak("Thank you.", "Questions?", "Thank you.");
	call(3).answer("Vielen Dank.");
	call(2).answer("Fragen?");
	await settle();
	assert.deepEqual(screen, []);
	call(1).answer("Danke.");
	await settle();
	assert.deepEqual(screen, ["Danke.", "Fragen?", "Vielen Dank."]);
});

test("an empty translation is a line too", async () => {
	const { screen, call, speak } = hall();
	speak("Um...", "Two.");
	call(1).answer("");
	call(2).answer("Zwei.");
	await settle();
	assert.deepEqual(screen, ["", "Zwei."]);
});

test("end resolves when the last line is on the screen, and not before", async () => {
	const { subtitles, screen, call, speak } = hall();
	speak("One.", "Two.", "Three.");
	let atTheEnd: string[] | undefined;
	const ended = subtitles.end().then(() => {
		atTheEnd = [...screen];
	});
	call(3).fail(new Error("the service is busy"));
	call(2).answer("Zwei.");
	await settle();
	assert.equal(atTheEnd, undefined, "end has resolved, and sentence 1 is still on its way");
	call(1).answer("Eins.");
	await settle();
	assert.deepEqual(
		atTheEnd,
		["Eins.", "Zwei.", "Three."],
		"all three are translated or refused, and this was on the screen when end resolved",
	);
	await ended;
});

test("a sentence after the end has an end of its own", async () => {
	const { subtitles, screen, call, speak } = hall();
	speak("Thank you.");
	call(1).answer("Danke.");
	await subtitles.end();
	speak("One more thing.");
	let atTheEnd: string[] | undefined;
	const ended = subtitles.end().then(() => {
		atTheEnd = [...screen];
	});
	await settle();
	assert.equal(atTheEnd, undefined, "end has resolved, and the last sentence is still on its way");
	call(2).answer("Noch etwas.");
	await settle();
	assert.deepEqual(atTheEnd, ["Danke.", "Noch etwas."]);
	await ended;
});

test("a talk without a sentence ends at once", async () => {
	const { subtitles } = hall();
	let ended = false;
	void subtitles.end().then(() => {
		ended = true;
	});
	await settle();
	assert.equal(ended, true, "nobody has said anything, and end waits");
});

test("the halls do not wait for each other", async () => {
	const [large, small] = [hall(), hall()];
	large.speak("One.");
	small.speak("Hello.");
	small.call(1).answer("Hallo.");
	await settle();
	assert.deepEqual([large.screen, small.screen], [[], ["Hallo."]]);
});
