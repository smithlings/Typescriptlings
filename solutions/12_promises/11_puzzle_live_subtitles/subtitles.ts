// "The subtitles must never overtake the speaker, and never wait without a reason."
//
// A conference shows translated subtitles on a screen in each hall. `say` is called with
// every sentence as soon as it has been spoken. `translate` asks a service, which needs a
// third of a second for one sentence and three seconds for another, and sometimes fails.
// `show` puts one more line on the screen, below the earlier ones. A line stays where it is.
//
// Done when: `Subtitles` keeps both halves of that promise, and
//  - every sentence is sent to the service at once, whatever is still on its way
//  - the lines stand in the order in which the sentences were spoken
//  - a line appears as soon as it is known and all earlier ones are on the screen
//  - a sentence that cannot be translated appears as it was spoken, in its place. An
//    empty translation is a translation, and its line is empty
//  - `end` resolves when every sentence that was spoken is on the screen
//  - each hall has its own `Subtitles`, and the halls do not wait for each other
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	/** Resolves when the lines of all sentences so far are on the screen. */
	#shown: Promise<void> = Promise.resolve();

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	/** Somebody on the stage has finished a sentence. */
	say(sentence: string): void {
		const line = this.#translate(sentence).catch(() => sentence);
		const before = this.#shown;
		this.#shown = (async () => {
			await before;
			this.#show(await line);
		})();
	}

	/** The talk is over. */
	end(): Promise<void> {
		return this.#shown;
	}
}
