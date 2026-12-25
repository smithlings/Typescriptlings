// The questions of a setup: one step at a time, and nothing without a yes.

/** The learner said no or pressed Ctrl+C. It is no failure. */
export class Stopped extends Error {}

/** Nobody can answer: the input has ended. */
export class NoAnswer extends Error {}

/** An error that says itself what to do next. */
export class Advice extends Error {}

/** One step. check looks whether it is done already. run follows a yes, and check has to agree afterwards. */
export interface Step {
	title: string;
	why: string;
	check(): Promise<{ found: string; ok: boolean }>;
	/** What the step deletes first. */
	deletes?: string;
	/** What setup does before the command, which needs it. */
	first?: string;
	command: string;
	run(): Promise<void>;
}

export interface Input {
	/** The next line, or undefined when the input has ended. A last line without a line break does not count. */
	line(): Promise<string | undefined>;
	close(): void;
}

/** Reads lines from a terminal that stays in its normal mode, so that Ctrl+C is a signal for the programs we start too. */
export function linesFrom(stream: NodeJS.ReadStream): Input {
	let text = "";
	let ended = stream.readableEnded || stream.destroyed;
	let wake = (): void => {};
	const onData = (part: string): void => {
		text += part;
		wake();
	};
	const onEnd = (): void => {
		ended = true;
		wake();
	};
	stream.setEncoding("utf8").on("data", onData).on("end", onEnd).on("error", onEnd).resume();
	return {
		async line() {
			for (;;) {
				const at = text.indexOf("\n");
				if (at >= 0) {
					const line = text.slice(0, at);
					text = text.slice(at + 1);
					return line;
				}
				if (ended) return undefined;
				await new Promise<void>((resolve) => {
					wake = resolve;
				});
			}
		},
		close() {
			stream.off("data", onData).off("end", onEnd).off("error", onEnd).pause();
		},
	};
}

/** Several lines, with those after the first below the text and not below its label. */
const below = (text: string): string => text.replaceAll("\n", "\n           ");

export class Walk {
	readonly signal: AbortSignal;
	/** How many steps there are. */
	of = 0;
	/** Whether a command has run. */
	changed = false;
	#number = 0;
	readonly #input: Input;
	readonly #write: (text: string) => void;

	constructor(input: Input, write: (text: string) => void, signal: AbortSignal) {
		this.#input = input;
		this.#write = write;
		this.signal = signal;
	}

	say(text: string): void {
		this.#write(`${text}\n`);
	}

	/** The answer in lower case. Ctrl+C is an answer too: stop. */
	async ask(question: string): Promise<string> {
		this.#write(question);
		const { promise: stopped, resolve: stop } = Promise.withResolvers<"stopped">();
		const onAbort = (): void => stop("stopped");
		this.signal.addEventListener("abort", onAbort);
		if (this.signal.aborted) onAbort();
		const answer = await Promise.race([stopped, this.#input.line().then((line) => ({ line }))]);
		this.signal.removeEventListener("abort", onAbort);
		if (answer === "stopped" || answer.line === undefined) this.say("");
		if (answer === "stopped" || this.signal.aborted) throw new Stopped();
		if (answer.line === undefined) throw new NoAnswer();
		return answer.line.trim().toLowerCase();
	}

	/** Asks until the answer is yes or no. No is Stopped. */
	async yes(question: string): Promise<void> {
		for (;;) {
			const answer = await this.ask(`${question} yes or no: `);
			if (answer === "yes" || answer === "y") return;
			if (answer === "no" || answer === "n") throw new Stopped();
			this.say("  Please type yes or no.");
		}
	}

	heading(title: string, why: string): void {
		this.#number++;
		this.say(`\nStep ${this.#number} of ${this.of}: ${title}`);
		this.say(`  Why:     ${below(why)}`);
	}

	/** The next step has the number of the last one. */
	again(): void {
		this.#number--;
	}

	async step(s: Step): Promise<void> {
		this.heading(s.title, s.why);
		const before = await s.check();
		this.say(`  Check:   ${before.found}`);
		if (before.ok) return;
		if (s.deletes !== undefined) this.say(`  Delete:  ${s.deletes}`);
		if (s.first !== undefined) this.say(`  First:   ${s.first}`);
		this.say(`  Command: ${below(s.command)}`);
		await this.yes("  Do this now?");
		this.changed = true;
		const name = `step ${this.#number}, ${s.title}`;
		try {
			await s.run();
		} catch (err) {
			if (this.signal.aborted) throw new Stopped();
			const Kind = err instanceof Advice ? Advice : Error;
			throw new Kind(`${name}: ${err instanceof Error ? err.message : String(err)}`, { cause: err });
		}
		if (this.signal.aborted) throw new Stopped();
		const after = await s.check();
		if (!after.ok) throw new Error(`${name}: the command ran, and still: ${after.found}`);
		this.say(`  Done:    ${after.found}`);
	}
}
