// Wrong: the sentence is the key, so the second "Thank you." takes the place of the first
// Caught by: the same sentence twice gives two lines, each in its place
export type Translate = (sentence: string) => Promise<string>;

export class Subtitles {
	readonly #translate: Translate;
	readonly #show: (line: string) => void;
	readonly #waiting: string[] = [];
	readonly #lines = new Map<string, string>();
	#idle = Promise.withResolvers<void>();

	constructor(translate: Translate, show: (line: string) => void) {
		this.#translate = translate;
		this.#show = show;
	}

	say(sentence: string): void {
		this.#waiting.push(sentence);
		const keep = (line: string): void => {
			this.#lines.set(sentence, line);
			this.#flush();
		};
		this.#translate(sentence).then(keep, () => keep(sentence));
	}

	#flush(): void {
		for (let next = this.#waiting[0]; next !== undefined; next = this.#waiting[0]) {
			const line = this.#lines.get(next);
			if (line === undefined) return;
			this.#show(line);
			this.#waiting.shift();
		}
		this.#idle.resolve();
	}

	end(): Promise<void> {
		return this.#waiting.length === 0 ? Promise.resolve() : this.#idle.promise;
	}
}
