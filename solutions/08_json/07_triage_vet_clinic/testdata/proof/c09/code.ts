interface Card {
	name: string;
	kilos: number;
	notes: string[];
}

class Undo {
	#steps: string[] = [];

	save(card: Card): void {
		this.#steps.push(JSON.stringify(card));
	}

	back(): Card | undefined {
		const step = this.#steps.pop();
		return step === undefined ? undefined : (JSON.parse(step) as Card);
	}
}

export { Undo };
